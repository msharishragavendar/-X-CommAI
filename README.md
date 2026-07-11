<p align="center">
  <img src="frontend/public/favicon.svg" alt="X-CommAI Logo" width="80" />
</p>

<h1 align="center">X-CommAI</h1>

<p align="center">
  <strong>AI-Powered Multimodal Communication Analysis Platform</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#api-endpoints">API</a> •
  <a href="#project-structure">Structure</a>
</p>

---

## 📖 Overview

**X-CommAI** is an AI-powered communication coaching platform that analyzes video recordings to provide detailed feedback on communication skills. It uses a **multimodal fusion approach** — combining **visual**, **acoustic**, and **linguistic** analysis — to score users on **Clarity**, **Confidence**, and **Engagement**.

Upload a video of yourself speaking (a presentation, interview practice, pitch, etc.), and X-CommAI will:

- 🎥 **Analyze your facial expressions** — eye contact, smile frequency, face visibility
- 🎤 **Process your vocal patterns** — pitch dynamics, energy levels, silence ratios
- 📝 **Parse your speech content** — words per minute, filler words, sentiment
- 🤖 **Fuse all modalities** using a Transformer-based Multi-Attention Block (MAB)
- 📊 **Generate actionable feedback** with explainable AI (XAI) and Grad-CAM visualizations

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Video Upload & Analysis** | Upload `.mp4`, `.avi`, `.mov`, or `.webm` files for instant AI analysis |
| **Multimodal Fusion Engine** | Transformer-based architecture combining visual, acoustic, and linguistic signals |
| **Score Dashboard** | Visual scores for Clarity, Confidence, and Engagement with detailed metric breakdowns |
| **Body Language Analysis** | Shoulder posture alignment, hand movement tracking via MediaPipe Pose |
| **Speech Metrics** | WPM, filler word detection, silence ratio, active speech duration |
| **Sentiment Analysis** | VADER-based sentiment scoring of transcribed speech |
| **Grad-CAM Visualization** | Explainable AI heatmaps highlighting areas of visual focus |
| **AI Coach Chat** | Interactive chat with an AI coach for personalized communication tips |
| **Session History** | Track progress over time with session comparison (requires login) |
| **PDF Report Export** | Download detailed analysis reports |
| **User Authentication** | Email/password registration & login with JWT-based auth |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)              │
│  VideoUploader → ScoreDashboard → CoachChat → Progress   │
└────────────────────────┬────────────────────────────────┘
                         │ REST API (HTTP)
┌────────────────────────▼────────────────────────────────┐
│                   Backend (FastAPI)                       │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │  Visual   │  │  Audio   │  │   Text   │               │
│  │ Service   │  │ Service  │  │ Service  │               │
│  │(OpenCV +  │  │(Librosa) │  │(Whisper +│               │
│  │MediaPipe) │  │          │  │  VADER)  │               │
│  └─────┬─────┘  └────┬─────┘  └────┬─────┘               │
│        │              │              │                    │
│        └──────────────┼──────────────┘                    │
│                       ▼                                  │
│        ┌──────────────────────────┐                      │
│        │   Fusion Engine (MAB)    │                      │
│        │  Swin Transformer +      │                      │
│        │  Multi-Attention Block   │                      │
│        └────────────┬─────────────┘                      │
│                     ▼                                    │
│        ┌──────────────────────────┐                      │
│        │   XAI Module (Grad-CAM   │                      │
│        │   + A2E Feedback)        │                      │
│        └──────────────────────────┘                      │
└──────────────────────────────────────────────────────────┘
```

### Multimodal Pipeline

1. **Visual Processing** — OpenCV extracts keyframes (1 per second); Haar Cascades detect faces, eyes, and smiles; MediaPipe Pose tracks body posture and hand gestures.
2. **Acoustic Analysis** — Librosa extracts pitch (F0), energy contours, silence ratios, and spectral features from the audio track.
3. **Linguistic Parsing** — OpenAI Whisper transcribes speech; VADER analyzes sentiment; custom logic counts filler words and computes WPM.
4. **Fusion Engine** — A Hierarchical Temporal Swin Transformer encodes visual features, while Transformer Encoder Layers process audio and text. A Multi-Attention Block (MAB) performs cross-modal attention to produce fused representations.
5. **Scoring & Feedback** — Hybrid scoring combines AI model outputs with heuristic rules. The XAI module generates Grad-CAM heatmaps and actionable feedback points.

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Python 3.10+** | Core language |
| **FastAPI** | REST API framework |
| **PyTorch** | Deep learning (Fusion Engine) |
| **OpenCV** | Video processing & face detection |
| **MediaPipe** | Body pose estimation |
| **Librosa** | Audio feature extraction |
| **OpenAI Whisper** | Speech-to-text transcription |
| **VADER Sentiment** | Text sentiment analysis |
| **SQLite** | Session & user storage |
| **JWT (python-jose)** | Authentication tokens |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 19** | UI framework |
| **Vite** | Build tool & dev server |
| **Chart.js** | Data visualization |
| **Axios** | HTTP client |
| **React Router v7** | Client-side routing |
| **Lucide React** | Icon library |
| **html2pdf.js** | PDF report generation |

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+** — [Download](https://www.python.org/downloads/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **Git** — [Download](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/msharishragavendar/-X-CommAI.git
cd -X-CommAI
```

### 2. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
.\venv\Scripts\Activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install fastapi uvicorn python-multipart pydantic pydantic-settings
pip install python-jose[cryptography] passlib[bcrypt] email-validator
pip install vaderSentiment mediapipe==0.10.14 openai-whisper

# Start the backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

> ⚠️ **Note:** The first run may take longer as Whisper downloads its model files. PyTorch and related ML libraries are large (~2GB+). Ensure you have sufficient disk space.

The backend API will be available at: **http://localhost:8000**  
Interactive API docs: **http://localhost:8000/docs**

### 3. Frontend Setup

Open a **new terminal** window:

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

### 4. Using the Application

1. Open **http://localhost:5173** in your browser
2. Upload a video file (`.mp4`, `.avi`, `.mov`, or `.webm`)
3. Wait for the AI analysis to complete (~15-30 seconds)
4. Review your scores, detailed metrics, and Grad-CAM visualization
5. Chat with the AI coach for personalized feedback
6. (Optional) Sign up to save sessions and track progress over time

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/analyze` | Upload and analyze a video | Optional |
| `POST` | `/api/chat` | Chat with AI coach | Optional |
| `GET` | `/api/sessions` | List all user sessions | Required |
| `GET` | `/api/sessions/:id` | Get session details | Required |
| `DELETE` | `/api/sessions/:id` | Delete a session | Required |
| `POST` | `/api/register` | Register a new user | — |
| `POST` | `/api/login` | Login with email/password | — |
| `POST` | `/api/auth/google` | Google OAuth authentication | — |
| `GET` | `/api/me` | Get current user profile | Required |

---

## 📁 Project Structure

```
X-CommAI/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── endpoints.py          # REST API routes
│   │   ├── core/
│   │   │   ├── auth.py               # JWT authentication logic
│   │   │   ├── config.py             # App configuration (settings)
│   │   │   └── database.py           # SQLite database operations
│   │   ├── models/
│   │   │   ├── fusion_engine.py      # Multimodal Transformer fusion model
│   │   │   └── xai_module.py         # Explainable AI (Grad-CAM + feedback)
│   │   ├── services/
│   │   │   ├── visual_service.py     # OpenCV + MediaPipe visual analysis
│   │   │   ├── audio_service.py      # Librosa acoustic feature extraction
│   │   │   └── text_service.py       # Whisper transcription + VADER sentiment
│   │   └── main.py                   # FastAPI app + multimodal pipeline
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   └── images/                   # Feature & hero images
│   ├── src/
│   │   ├── components/
│   │   │   ├── VideoUploader.jsx     # Video upload with drag & drop
│   │   │   ├── ScoreDashboard.jsx    # Score display + detailed metrics
│   │   │   ├── CoachChat.jsx         # AI coaching chat interface
│   │   │   ├── ProgressDashboard.jsx # Session history & comparison
│   │   │   ├── CircularProgress.jsx  # Animated circular score display
│   │   │   ├── FeedbackList.jsx      # Actionable feedback display
│   │   │   ├── Navbar.jsx            # Navigation bar
│   │   │   └── SessionComparison.jsx # Compare multiple sessions
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Authentication state management
│   │   ├── pages/
│   │   │   ├── Login.jsx             # Login page
│   │   │   └── Signup.jsx            # Registration page
│   │   ├── App.jsx                   # Main app with routing
│   │   ├── App.css                   # Global styles & design system
│   │   └── main.jsx                  # React entry point
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## 📄 License

This project is developed for academic and research purposes.

---

<p align="center">
  Built with ❤️ using Multimodal AI
</p>
