import requests
import json
import os

BASE_URL = "http://127.0.0.1:8000/api"

def test_analyze_guest():
    print("\n--- Testing Guest Analysis ---")
    # Create a tiny dummy file (may fail if the pipeline expects a real video, but we can check if it gets past 401)
    dummy_file = "dummy.mp4"
    with open(dummy_file, "wb") as f:
        f.write(b"dummy content")
    
    try:
        files = {'file': (dummy_file, open(dummy_file, 'rb'), 'video/mp4')}
        response = requests.post(f"{BASE_URL}/analyze", files=files)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 400 and "Unsupported file format" in response.text:
            print("SUCCESS: Got 400 (Unsupported format) instead of 401 (Unauthorized). Auth is optional!")
        elif response.status_code == 401:
            print("FAILURE: Still got 401 Unauthorized.")
        else:
            print(f"Response: {response.text[:200]}...")
    finally:
        if os.path.exists(dummy_file):
            os.remove(dummy_file)

if __name__ == "__main__":
    test_analyze_guest()
