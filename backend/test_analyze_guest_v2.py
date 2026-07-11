import requests
import json
import os

BASE_URL = "http://localhost:8000/api"

def test_analyze_guest_unsupported_format():
    print("\n--- Testing Guest Analysis (Unsupported Format) ---")
    dummy_file = "dummy.txt"
    with open(dummy_file, "wb") as f:
        f.write(b"dummy content")
    
    try:
        with open(dummy_file, 'rb') as f:
            files = {'file': (dummy_file, f, 'text/plain')}
            response = requests.post(f"{BASE_URL}/analyze", files=files)
            print(f"Status Code: {response.status_code}")
            print(f"Response Detail: {response.text}")
            if response.status_code == 400 and "Unsupported file format" in response.text:
                print("SUCCESS: Got 400 (Unsupported format) instead of 401 (Unauthorized). Auth is optional!")
            elif response.status_code == 401:
                print("FAILURE: Still got 401 Unauthorized.")
            else:
                print(f"Unexpected Code: {response.status_code}")
    finally:
        if os.path.exists(dummy_file):
            try:
                os.remove(dummy_file)
            except Exception as e:
                print(f"Could not remove dummy file: {e}")

if __name__ == "__main__":
    test_analyze_guest_unsupported_format()
