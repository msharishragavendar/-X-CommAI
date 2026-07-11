import base64
import cv2
import tempfile
import os
import uuid
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
from app.core.database import (
    save_session, get_all_sessions, delete_session, get_session,
    create_user, get_user_by_email
)
from app.core.auth import (
    get_password_hash, verify_password, create_access_token, 
    get_current_user, get_current_user_optional
)

router = APIRouter()

@router.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user_optional)
):
    """Securely analyze video and link to user_id."""
    if not file.filename.endswith(('.mp4', '.avi', '.mov', 'webm')):
        raise HTTPException(status_code=400, detail="Unsupported file format")

    from app.main import run_pipeline 

    temp_vid_path = None
    try:
        contents = await file.read()
        with tempfile.NamedTemporaryFile(delete=False, suffix='.mp4') as temp_vid:
            temp_vid.write(contents)
            temp_vid_path = temp_vid.name

        res = run_pipeline(temp_vid_path)

        ret, buffer = cv2.imencode('.jpg', res["grad_cam_frame"])
        grad_cam_b64 = base64.b64encode(buffer).decode('utf-8')

        response_data = {
            "topic": res["feedback"].get("topic", "General Communication"),
            "transcription": res["transcription"]["text"],
            "overall": round(res["scores"]["overall"], 2),
            "clarity": round(res["scores"]["clarity"], 2),
            "confidence": round(res["scores"]["confidence"], 2),
            "engagement": round(res["scores"]["engagement"], 2),
            "metrics": {
                "wpm": int(res["transcription"]["words_per_minute"]),
                "wordCount": res["transcription"]["word_count"],
                "duration": f"{res['transcription']['duration_sec']:.1f}",
                "silence": f"{res['audio']['silence_duration_sec']:.2f}",
                "silenceRatio": f"{res['audio']['silence_ratio']:.0%}",
                "activeSpeech": f"{res['audio'].get('active_speech_sec', 0):.1f}",
                "fillers": res["transcription"]["filler_words_count"],
                "fillerDetail": res["transcription"]["filler_words_detail"],
                "sentiment": res["transcription"].get("sentiment", "Neutral"),
                "sentimentScores": res["transcription"].get("sentiment_scores", {}),
                "smileRatio": f"{res['visual']['smile_time_ratio']:.0%}",
                "eyeContactRatio": f"{res['visual']['eye_contact_time_ratio']:.0%}",
                "bodyPostureScore": f"{res['visual'].get('body_posture_score', 1.0):.2f}",
                "handMovement": res['visual'].get('hand_movement', 'Unknown'),
                "meanPitch": f"{res['audio']['mean_pitch_hz']:.1f}",
                "pitchVariability": f"{res['audio'].get('pitch_variability_hz', 0):.1f}",
                "energyLevel": res['audio'].get('energy_label', 'N/A'),
                "faceTimeRatio": f"{res['visual']['face_time_ratio']:.0%}"
            },
            "feedback": res["feedback"]["feedback_points"],
            "grad_cam_b64": f"data:image/jpeg;base64,{grad_cam_b64}"
        }

        # Persist the session to the database if user is logged in
        try:
            user_id = current_user.get('id') if current_user else None
            session_id = save_session(response_data, user_id=user_id)
            response_data["session_id"] = session_id
        except Exception as db_err:
            print(f"[WARN] Failed to save session to DB: {db_err}")

        return JSONResponse(content=response_data)

    except Exception as e:
        import traceback
        error_msg = f"{str(e)}\n{traceback.format_exc()}"
        print(f"[ERROR] Analysis failed: {error_msg}")
        raise HTTPException(status_code=500, detail=str(e) or "Internal Server Error during analysis")
    finally:
        if temp_vid_path and os.path.exists(temp_vid_path):
            os.unlink(temp_vid_path)


@router.get("/sessions")
async def sessions_list(current_user: dict = Depends(get_current_user)):
    """Return all sessions for the logged-in user."""
    sessions = get_all_sessions(user_id=current_user['id'])
    return JSONResponse(content={"sessions": sessions})

@router.get("/sessions/{session_id}")
async def session_detail(session_id: int, current_user: dict = Depends(get_current_user)):
    """Return detailed metrics for a specific session."""
    session = get_session(session_id, user_id=current_user['id'])
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return JSONResponse(content=session)

@router.delete("/sessions/{session_id}")
async def remove_session(session_id: int, current_user: dict = Depends(get_current_user)):
    """Delete a session."""
    deleted = delete_session(session_id, user_id=current_user['id'])
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")
    return JSONResponse(content={"deleted": True})

class ChatRequest(BaseModel):
    message: str
    history: list = []
    metrics: dict = {}

@router.post("/chat")
async def chat_with_coach(req: ChatRequest, current_user: dict = Depends(get_current_user_optional)):
    """Handle interactive coaching chat."""
    from app.models.xai_module import xai_service
    try:
        reply = xai_service.generate_chat_reply(req.message, req.history, req.metrics)
        return JSONResponse(content={"reply": reply})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- AUTH ENDPOINTS ---

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

@router.post("/register", response_model=Token)
async def register(user_in: UserRegister):
    if get_user_by_email(user_in.email):
        raise HTTPException(status_code=400, detail="User already exists")
    
    user_id = str(uuid.uuid4())
    user_data = {
        "id": user_id,
        "email": user_in.email,
        "hashed_password": get_password_hash(user_in.password),
        "full_name": user_in.full_name,
        "auth_provider": "local"
    }
    create_user(user_data)
    
    access_token = create_access_token(data={"sub": user_id})
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {"id": user_id, "email": user_in.email, "full_name": user_in.full_name}
    }

@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = get_user_by_email(form_data.username) # OAuth2 uses 'username' field for email
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"], "avatar": user["avatar"]}
    }

class GoogleAuthRequest(BaseModel):
    token: str # ID Token from Google
    email: str
    name: str = None
    picture: str = None

@router.post("/auth/google", response_model=Token)
async def google_auth(req: GoogleAuthRequest):
    # In a real app, verify the token with Google:
    # idinfo = id_token.verify_oauth2_token(req.token, requests.Request(), GOOGLE_CLIENT_ID)
    
    user = get_user_by_email(req.email)
    if not user:
        user_id = str(uuid.uuid4())
        user_data = {
            "id": user_id,
            "email": req.email,
            "full_name": req.name,
            "avatar": req.picture,
            "auth_provider": "google"
        }
        create_user(user_data)
        user = user_data
    
    access_token = create_access_token(data={"sub": user["id"]})
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"], "avatar": user["avatar"]}
    }

@router.get("/me")
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return JSONResponse(content=current_user)
