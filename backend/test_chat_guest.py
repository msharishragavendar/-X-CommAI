import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_chat_guest():
    print("\n--- Testing Guest Chat (No Token) ---")
    payload = {
        "message": "How can I improve my confidence?",
        "history": [],
        "metrics": {"overall": 0.5, "metrics": {"wpm": 130, "fillers": 2}}
    }
    
    try:
        response = requests.post(f"{BASE_URL}/chat", json=payload)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("SUCCESS: Guest chat is working!")
            print(f"Reply: {response.json().get('reply')[:100]}...")
        else:
            print(f"FAILURE: Got status {response.status_code}")
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_chat_guest()
