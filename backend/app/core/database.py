import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "sessions.db")

def _get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Create tables if they don't exist."""
    conn = _get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            hashed_password TEXT,
            full_name TEXT,
            avatar TEXT,
            auth_provider TEXT DEFAULT 'local',
            created_at TEXT NOT NULL
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            created_at TEXT NOT NULL,
            overall REAL,
            clarity REAL,
            confidence REAL,
            engagement REAL,
            wpm INTEGER,
            word_count INTEGER,
            duration REAL,
            fillers INTEGER,
            silence_ratio TEXT,
            smile_ratio TEXT,
            eye_contact TEXT,
            mean_pitch TEXT,
            pitch_variability TEXT,
            energy_level TEXT,
            face_time_ratio TEXT,
            active_speech TEXT,
            transcription TEXT,
            feedback TEXT,
            sentiment TEXT,
            sentiment_scores TEXT,
            body_posture TEXT,
            hand_movement TEXT,
            grad_cam TEXT,
            topic TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    """)
    # Handle backward compatibility for existing DBs
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN sentiment TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN sentiment_scores TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN body_posture TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN hand_movement TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN grad_cam TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN topic TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN user_id TEXT")
    except sqlite3.OperationalError: pass
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN feedback TEXT")
    except sqlite3.OperationalError: pass
    
    conn.commit()
    conn.commit()
    conn.close()

def save_session(data: dict, user_id: str = None) -> int:
    """Save an analysis session and return its ID."""
    conn = _get_conn()
    m = data.get("metrics", {})
    import json
    cur = conn.execute("""
        INSERT INTO sessions 
        (user_id, created_at, overall, clarity, confidence, engagement, wpm, word_count, duration,
         fillers, silence_ratio, smile_ratio, eye_contact, mean_pitch, pitch_variability,
         energy_level, face_time_ratio, active_speech, transcription, feedback, sentiment,
         sentiment_scores, body_posture, hand_movement, grad_cam, topic)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        datetime.now().isoformat(),
        data.get("overall"),
        data.get("clarity"),
        data.get("confidence"),
        data.get("engagement"),
        m.get("wpm"),
        m.get("wordCount"),
        m.get("duration"),
        m.get("fillers"),
        m.get("silenceRatio"),
        m.get("smileRatio"),
        m.get("eyeContactRatio"),
        m.get("meanPitch"),
        m.get("pitchVariability"),
        m.get("energyLevel"),
        m.get("faceTimeRatio"),
        m.get("activeSpeech"),
        data.get("transcription"),
        json.dumps(data.get("feedback", [])),
        m.get("sentiment"),
        json.dumps(m.get("sentimentScores", {})),
        m.get("bodyPostureScore"),
        m.get("handMovement"),
        data.get("grad_cam_b64"),
        data.get("topic")
    ))
    conn.commit()
    session_id = cur.lastrowid
    conn.close()
    return session_id

def get_session(session_id: int, user_id: str = None):
    """Return a single session entirely."""
    conn = _get_conn()
    if user_id:
        row = conn.execute("SELECT * FROM sessions WHERE id = ? AND user_id = ?", (session_id, user_id)).fetchone()
    else:
        row = conn.execute("SELECT * FROM sessions WHERE id = ?", (session_id,)).fetchone()
    conn.close()
    if not row: return None
    import json
    s = dict(row)
    # Deserialize JSON fields
    if s.get("feedback"):
        try: s["feedback"] = json.loads(s["feedback"])
        except: pass
    if s.get("sentiment_scores"):
        try: s["sentiment_scores"] = json.loads(s["sentiment_scores"])
        except: pass
    return s

def get_all_sessions(user_id: str = None) -> list:
    """Return all sessions ordered by date ascending."""
    conn = _get_conn()
    if user_id:
        rows = conn.execute("SELECT * FROM sessions WHERE user_id = ? ORDER BY created_at ASC", (user_id,)).fetchall()
    else:
        rows = conn.execute("SELECT * FROM sessions ORDER BY created_at ASC").fetchall()
    conn.close()
    return [dict(row) for row in rows]

def delete_session(session_id: int, user_id: str = None) -> bool:
    """Delete a session by ID."""
    conn = _get_conn()
    if user_id:
        cur = conn.execute("DELETE FROM sessions WHERE id = ? AND user_id = ?", (session_id, user_id))
    else:
        cur = conn.execute("DELETE FROM sessions WHERE id = ?", (session_id,))
    conn.commit()
    deleted = cur.rowcount > 0
    conn.close()
    return deleted

# --- User Management ---
def create_user(user_data: dict):
    conn = _get_conn()
    conn.execute("""
        INSERT INTO users (id, email, hashed_password, full_name, avatar, auth_provider, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        user_data['id'],
        user_data['email'],
        user_data.get('hashed_password'),
        user_data.get('full_name'),
        user_data.get('avatar'),
        user_data.get('auth_provider', 'local'),
        datetime.now().isoformat()
    ))
    conn.commit()
    conn.close()

def get_user_by_email(email: str):
    conn = _get_conn()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    return dict(row) if row else None

def get_user_by_id(user_id: str):
    conn = _get_conn()
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    conn.close()
    return dict(row) if row else None

# Initialize DB on import
init_db()
