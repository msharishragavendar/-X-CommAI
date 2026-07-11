from pydantic_settings import BaseSettings
from typing import List, Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "X-CommAI API"
    VERSION: str = "1.0.0"
    BACKEND_CORS_ORIGINS: List[str] = ["*"]
    GEMINI_API_KEY: Optional[str] = "AIzaSyBkLUwLgBS5z16z2_aKdOCKo0S5JFoMc48"
    SECRET_KEY: str = "73738292920202029383838383d838383e83838383" # In production, use a secure env var
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 1 week
    GOOGLE_CLIENT_ID: Optional[str] = None
    
    class Config:
        case_sensitive = True

settings = Settings()
