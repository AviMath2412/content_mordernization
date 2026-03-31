from flask import Flask, request, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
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

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Configure Gemini
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")

app = Flask(__name__)
CORS(app)

# Initialize Rate Limiter (Locks to IP Address)
limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)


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
@limiter.limit("10 per minute") # Specific limit for this high-cost endpoint
def moderate():
    data = request.json
    if not data or "text" not in data:
        return jsonify({"error": "Text is required"}), 400

    text = data["text"].strip()
    if not text:
        return jsonify({"error": "Text cannot be empty"}), 400

    user_id = data.get("user_id")
    email = data.get("email")

    if user_id:
        try:
            conn = get_db_connection()
            cur = conn.cursor()
            cur.execute(
                "INSERT INTO users (id, email) VALUES (%s, %s) ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email",
                (user_id, email)
            )
            conn.commit()
            cur.close()
            conn.close()
        except Exception as e:
            print(f"User sync error: {e}")

    # 🛑 DB CACHING: Check if we've already moderated this exact text
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            "SELECT toxicity_score, verdict, explanation, suggestion, created_at FROM moderations WHERE text = %s AND user_id IS NOT DISTINCT FROM %s ORDER BY created_at DESC LIMIT 1",
            (text, user_id)
        )
        cached = cur.fetchone()
        if cached:
            cur.close()
            conn.close()
            return jsonify({
                "text": text,
                "toxicity_score": float(cached[0]),
                "verdict": cached[1],
                "explanation": cached[2],
                "suggestion": cached[3],
                "created_at": cached[4].isoformat(),
                "cached": True # Flag to show frontend it was an instant return
            })
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Cache check error: {e}")
        # If caching fails for some reason (DB down), we still proceed to API call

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

        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO moderations (user_id, text, toxicity_score, verdict, explanation, suggestion) VALUES (%s, %s, %s, %s, %s, %s)",
            (user_id, text, toxicity_score, verdict, explanation, suggestion)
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
    user_id = request.args.get('user_id')
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        if user_id:
            cur.execute("SELECT text, toxicity_score, verdict, created_at, explanation, suggestion FROM moderations WHERE user_id = %s ORDER BY created_at DESC LIMIT 10", (user_id,))
        else:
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