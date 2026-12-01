# AI Meeting Minutes Generator — Corporate Intelligence Suite
> **B.Tech Final Year AI & ML Mini Project**

An end-to-end, production-ready AI-powered web application that converts meeting audio into structured meeting minutes using Speech-to-Text (OpenAI Whisper), Large Language Models (Google Gemini API), spaCy NLP, and Sentence Transformers RAG vector search.

Beyond basic transcript summarization, the application includes 4 novel AI-powered modules designed to enhance corporate meeting quality and project decision-making.

---

## 🌟 Key Features

### 🔹 Core Processing Pipeline
- **Multi-Format Audio Upload**: Supports `.mp3`, `.mpeg`, `.wav`, `.m4a`, and `.aac` audio files.
- **Speech-to-Text (STT)**: OpenAI Whisper engine for accurate speaker-aware transcription.
- **LLM Minutes Generation**: Extracts Title, Date, Duration, Participants, Agenda, Executive Summary, Key Discussion Points, Decisions Agreed Upon, Action Items, Risks, and Next Meeting Date.
- **ReportLab PDF Generation**: Automatically renders a styled executive report PDF complete with corporate logo header, formatted tables, quality scores, and decision risk trees.

### 🚀 Novel AI Modules (Beyond Base Paper)
1. **AI Action Tracker (Proposed Feature 1)**: Converts meeting action items into trackable tasks with Assignee, Deadline, Priority, and Status (`Pending`, `In Progress`, `Completed`, `Overdue`). Allows real-time manual status updates and task analytics.
2. **AI Meeting Q&A - RAG Engine (Proposed Feature 2)**: Natural language conversational chatbot interface trained on stored meeting transcripts, summaries, decisions, and deadlines. Answers user questions strictly using stored meeting data with source title and date citations.
3. **AI Missing Information Detector (Proposed Feature 3)**: Evaluates meeting completeness with a Meeting Validation Score (0–100%). Detects unassigned task owners, missing deadlines, missing priorities, and unresolved discussion points, providing actionable suggestions to improve meeting quality.
4. **AI Decision Impact Analyzer (Proposed Feature 4)**: Predicts downstream ripple effects of critical decisions (e.g., *Backend delay -> Testing delay -> Project completion risk*). Assigns risk levels (`High`, `Medium`, `Low`), affected software modules, and strategic mitigation recommendations.

---

## 🏗️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (Vite), Tailwind CSS, Framer Motion, React Router DOM, Chart.js, React Icons, Lucide Icons |
| **Backend** | Python Flask, Flask-JWT-Extended, Flask-CORS |
| **Database** | SQLite (SQLAlchemy ORM) |
| **AI Models** | OpenAI Whisper (STT), Google Gemini API (LLM), spaCy NLP, Sentence Transformers |
| **PDF Engine** | ReportLab Canvas & Pluggable DocTemplate |
| **Authentication**| JWT Authentication & Password Hashing |

---

## 📂 Deployment Folder Structure

```
Mini Project/
├── backend/
│   ├── app.py                  # Main Flask application entry point & DB seeder
│   ├── config.py               # Application configuration & API keys
│   ├── database.py             # SQLite SQLAlchemy database models
│   ├── requirements.txt        # Backend dependencies
│   ├── generate_samples.py     # Script to generate sample audio files
│   ├── routes/
│   │   ├── auth.py             # Login, Register, Forgot Password, Profile
│   │   ├── meeting.py          # Audio Upload, STT, Minutes Generation, History
│   │   ├── action_tracker.py   # Action item management & status updates
│   │   ├── validation.py       # Missing Information validation statistics
│   │   ├── decision_impact.py # Decision impact risk analytics
│   │   ├── chat.py             # RAG AI Q&A Chatbot endpoint
│   │   └── pdf.py              # ReportLab PDF download endpoint
│   ├── services/
│   │   ├── stt_service.py      # OpenAI Whisper / fallback audio processor
│   │   ├── llm_service.py      # Google Gemini API & NLP heuristic engine
│   │   ├── rag_service.py      # RAG semantic vector query search engine
│   │   └── pdf_service.py      # ReportLab executive PDF layout generator
│   ├── uploads/                # Storage for uploaded MP3, WAV, M4A, AAC
│   └── generated_pdfs/         # Storage for generated ReportLab PDFs
├── frontend/
│   ├── package.json            # React frontend dependencies
│   ├── vite.config.js          # Vite configuration with API proxy
│   ├── tailwind.config.js      # Tailwind CSS configuration with dark mode
│   ├── index.html              # HTML entry point with Google Fonts
│   └── src/
│       ├── index.css           # Glassmorphism utilities & scrollbars
│       ├── main.jsx            # React root mount
│       ├── App.jsx             # React Router DOM & protected layout
│       ├── context/
│       │   ├── AuthContext.jsx # JWT authentication state management
│       │   └── ThemeContext.jsx# Dark/Light theme state
│       ├── services/
│       │   └── api.js          # Axios client with JWT interceptors
│       ├── components/
│       │   ├── Navbar.jsx      # Top header with user profile & theme toggle
│       │   ├── Sidebar.jsx     # Navigation menu with active state badges
│       │   ├── Toast.jsx       # Toast notification system
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── Login.jsx       # Corporate blue & white login with Quick Demo button
│           ├── Register.jsx    # User registration screen
│           ├── ForgotPassword.jsx
│           ├── Dashboard.jsx   # 8 Metric Cards, 4 Chart.js graphs, Recent Meetings
│           ├── UploadMeeting.jsx # Audio dropzone & 5-stage progress loader
│           ├── MeetingMinutes.jsx # Detailed minutes, agenda, decisions, actions, PDF
│           ├── ActionTracker.jsx # Task status board & status editor
│           ├── MissingInfo.jsx # Completeness gauge & missing info report
│           ├── DecisionImpact.jsx # Decision risk trees & recommendations
│           ├── AIQnA.jsx       # RAG AI Chatbot with source citations
│           ├── MeetingHistory.jsx # Search, filter, sort, and PDF exports
│           └── Settings.jsx    # API key setup & theme preferences
└── README.md
```

---

## ⚡ Quick Setup & Running Guide

### 1️⃣ Backend Setup (Python Flask)
```bash
# Navigate to backend directory
cd backend

# Create `backend/.env` and add an OpenAI key to transcribe real recordings
OPENAI_API_KEY=your_openai_api_key

# Install dependencies
pip install -r requirements.txt

# Run sample generator script (Optional)
python generate_samples.py

# Start Flask server
python app.py
```
> Server will start at `http://localhost:5000` and automatically create the SQLite database with seed demo data!

### 2️⃣ Frontend Setup (React.js + Vite)
```bash
# Navigate to frontend directory
cd frontend

# Install node dependencies
npm install

# Start Vite development server
npm run dev
```
> Open your browser at `http://localhost:3000`.

---

## 🎓 Project Demonstration Guide (For Review Panel)

1. **Sign In**: Click **"Quick Demo Sign In"** on the login page to enter as `admin@corporate.com`.
2. **Dashboard Overview**: Show the 8 KPI Metric Cards and 4 Chart.js analytics graphs (Task Completion, Meeting Volume, Decision Risks, Pending vs Completed).
3. **Upload & Process Meeting**:
   - Navigate to **Upload Meeting**.
   - Either drag & drop an audio file (`.mp3`, `.wav`) or click **"Process Sample Audio"**.
   - Demonstrate the animated 5-stage progress loader bar.
4. **Meeting Minutes & PDF Export**:
   - Review generated Meeting Minutes (Title, Date, Participants, Executive Summary, Key Discussions, Decisions, Action Items Table, Risks).
   - Click **"Download Professional PDF"** to demonstrate ReportLab PDF generation.
5. **Demonstrate Proposed Features**:
   - **AI Action Tracker**: Show task filtering and update a task status from `Pending` to `Completed`.
   - **AI Missing Info Detector**: Show the Meeting Completeness Score (e.g. 78%) and missing owner/deadline alerts.
   - **AI Decision Impact Analyzer**: Show decision risk levels (`High`, `Medium`, `Low`) and downstream impact prediction.
   - **AI Meeting Q&A (RAG Chat)**: Click sample questions like *"Who is responsible for Backend?"* or *"What decisions were taken?"* to show semantic answers with meeting citations.
