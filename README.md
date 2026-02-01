# 🛡️ AI Content Modernization Dashboard

ModernGuard is a professional-grade safety platform designed to analyze, explain, and modernize digital content. By combining the speed of **Perspective API** with the intelligence of **Google Gemini AI**, it provides a comprehensive workflow for maintaining brand safety and professional standards.

![Glassmorphism Design](https://img.shields.io/badge/Design-Glassmorphism-blueviolet)
![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black)
![Flask](https://img.shields.io/badge/Backend-Flask-lightgrey)

---

## ✨ Key Features

- **🎯 Precision Scoring**: Real-time Toxicity analysis using Google's Perspective API.
- **🧠 AI-Powered Explanations**: Uses Gemini 1.5 Flash to explain *why* content is problematic, identifying specific tonal or phrasing issues.
- **🔄 Modernized Rephrasing**: Automatically generates professional, non-toxic alternatives for flagged content.
- **✨ One-Click Correction**: "Apply & Re-analyze" feature to instantly modernize your text and verify safety.
- **📊 Risk Quotient**: A visual, color-coded risk meter (Safe → High Risk) for immediate assessment.
- **📜 Historical Logs**: Keeps track of recent moderations with persistent storage via Neon PostgreSQL.
- **💎 Premium UI**: A modern, glassmorphic dashboard built with accessibility and visual hierarchy in mind.

---

## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Vanilla CSS Modules (Glassmorphism & Dynamic UI)
- **Language**: TypeScript
- **State Management**: React Hooks (useState, useEffect, useRef)

### Backend
- **Framework**: Flask (Python)
- **Database**: PostgreSQL (Hosted on Neon DB)
- **AI Libraries**: 
  - `google-generativeai` (Gemini 1.5 Flash)
  - `perspective-api` (via direct HTTP requests)
- **Environment**: Python 3.9+

---

## 🛠️ Installation & Setup

### 1. Prerequisites
- A Google Cloud API Key (with Perspective API and Gemini API enabled).
- A PostgreSQL Database (e.g., [Neon.tech](https://neon.tech/)).
- Node.js & Python installed.

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```
Create a `.env` file in the `backend/` directory:
```env
PERSPECTIVE_API_KEY=your_google_api_key
DATABASE_URL=your_postgresql_url
FLASK_ENV=development
```
Start the server:
```bash
python app.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Start the development server:
```bash
npm run dev
```

---

## 📖 How it Works

1. **Input**: Type or paste content into the glassmorphic composer.
2. **Analyze**: Performance-grade scoring via Perspective API determines the toxicity level.
3. **Expand**: If the risk is elevated, click "Analysis Details" to see the Gemini-powered breakdown.
4. **Modernize**: Review the "Modernized Alternative" and click **Apply** to fix your content instantly.

---

## 🛡️ Safety & Architecture

ModernGuard uses a **Dual-AI Verification** architecture:
- **Phase 1 (Filtering)**: Perspective API provides high-speed, objective metrics.
- **Phase 2 (Content Enhancement)**: Gemini 1.5 Flash provides subjective reasoning and generative rephrasing, ensuring the modernized content retains the original intent while stripping the toxicity.

---

## 📄 License
MIT License - Developed for AI Content Modernization and Safety.
