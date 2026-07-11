import asyncio
from app.models.xai_module import xai_service

def test():
    from app.core.config import settings
    print(f"Using key: {settings.GEMINI_API_KEY}")
    print("Testing generate_chat_reply...")
    reply = xai_service.generate_chat_reply(
        message="Did I use too many filler words?",
        history=[],
        metrics={"overall": 0.8}
    )
    print("REPLY:", reply)

if __name__ == "__main__":
    test()
