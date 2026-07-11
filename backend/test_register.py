import requests
import uuid

BASE_URL = "http://localhost:8000/api"

def test_register():
    print("\n--- Testing Signup Endpoint on 8000 ---")
    unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    payload = {
        "email": unique_email,
        "password": "testpassword123",
        "full_name": "Test User"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/register", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        if response.status_code == 200:
            print("SUCCESS: Signup endpoint is working correctly.")
        else:
            print(f"FAILURE: Received status code {response.status_code}")
    except Exception as e:
        print(f"ERROR: Could not connect to the server: {e}")

if __name__ == "__main__":
    test_register()
