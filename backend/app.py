from flask import Flask, request, jsonify
from flask_cors import CORS
from db import init_db, get_db_connection
import os
import requests
from dotenv import load_dotenv
from datetime import datetime
import google.generativeai as genai
import json

load_dotenv()

PERSPECTIVE_API_KEY = os.getenv("PERSPECTIVE_API_KEY")

# Configure Gemini
genai.configure(api_key=PERSPECTIVE_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")

app = Flask(__name__)
CORS(app)


PERSPECTIVE_API_URL = (
    f"https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze"
    f"?key={PERSPECTIVE_API_KEY}"
)

@app.route('/health')
def health():
    # Optional: test DB connection
    try:
        conn = get_db_connection()
        conn.close()
        return jsonify({"status": "OK", "db": "connected"})
    except Exception as e:
        return jsonify({"status": "ERROR", "db": str(e)}), 500


@app.route("/moderate", methods=["POST"])
def moderate():
    data = request.json
    if not data or "text" not in data:
        return jsonify({"error": "Text is required"}), 400

    text = data["text"].strip()
    if not text:
        return jsonify({"error": "Text cannot be empty"}), 400

    payload = {
        "comment": {"text": text},
        "languages": ["en"],
        "requestedAttributes": {"TOXICITY": {}},
    }

    try:
        response = requests.post(PERSPECTIVE_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()

        toxicity_score = result["attributeScores"]["TOXICITY"]["summaryScore"]["value"]
        verdict = "TOXIC" if toxicity_score > 0.8 else "Safe"

        # ✨ GET EXPLANATION AND ALTERNATIVE FROM GEMINI
        explanation = "No issues found."
        suggestion = text
        
        if toxicity_score > 0.3: # Even low-mid risk gets suggestions
            prompt = f"""
            Analyze the following text for safety and toxicity. 
            Text: '{text}'
            
            Provide the following in a strictly valid JSON format:
            {{
              "explanation": "Briefly describe what phrasing or tone is problematic.",
              "suggestion": "A professional, non-toxic version of the input text."
            }}
            """
            try:
                gen_res = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
                ai_data = json.loads(gen_res.text)
                explanation = ai_data.get("explanation", explanation)
                suggestion = ai_data.get("suggestion", suggestion)
            except Exception as ge:
                print(f"Gemini error: {ge}")
                explanation = "Error generating detailed analysis."

        # 🔥 SAVE TO NEON DB
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO moderations (text, toxicity_score, verdict, explanation, suggestion) VALUES (%s, %s, %s, %s, %s)",
            (text, toxicity_score, verdict, explanation, suggestion)
        )
        conn.commit()
        cur.close()
        conn.close()

        return jsonify({
            "text": text,
            "toxicity_score": round(toxicity_score, 3),
            "verdict": verdict,
            "explanation": explanation,
            "suggestion": suggestion,
            "created_at": datetime.now().isoformat()
        })

    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route("/history", methods=["GET"])
def get_history():
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT text, toxicity_score, verdict, created_at, explanation, suggestion FROM moderations ORDER BY created_at DESC LIMIT 10")
        rows = cur.fetchall()
        cur.close()
        conn.close()

        history = [
            {
                "text": row[0],
                "toxicity_score": float(row[1]),
                "verdict": row[2],
                "created_at": row[3].isoformat(),
                "explanation": row[4],
                "suggestion": row[5]
            }
            for row in rows
        ]
        return jsonify(history)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


init_db()  # runs once when server starts
if __name__ == "__main__":
    app.run(debug=True, port=5001)