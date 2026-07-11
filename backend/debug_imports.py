try:
    print("Testing visual_service...")
    from app.services.visual_service import visual_service
    print("visual_service loaded successfully.")
except Exception as e:
    print(f"FAILED to load visual_service: {e}")

try:
    print("\nTesting audio_service...")
    from app.services.audio_service import audio_service
    print("audio_service loaded successfully.")
except Exception as e:
    print(f"FAILED to load audio_service: {e}")

try:
    print("\nTesting text_service...")
    from app.services.text_service import text_service
    print("text_service loaded successfully.")
except Exception as e:
    print(f"FAILED to load text_service: {e}")

try:
    print("\nTesting fusion_engine...")
    from app.models.fusion_engine import fusion_model
    print("fusion_engine loaded successfully.")
except Exception as e:
    print(f"FAILED to load fusion_engine: {e}")

try:
    print("\nTesting xai_service...")
    from app.models.xai_module import xai_service
    print("xai_service loaded successfully.")
except Exception as e:
    print(f"FAILED to load xai_service: {e}")
