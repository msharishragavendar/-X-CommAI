import requests

key = "AIzaSyBkLUwLgBS5z16z2_aKdOCKo0S5JFoMc48"
models_to_test = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-2.5-flash"]

for model in models_to_test:
    print(f"--- Testing {model} ---")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    data = {"contents": [{"parts": [{"text": "Hello"}]}]}
    try:
        response = requests.post(url, json=data)
        print(f"Status: {response.status_code}")
        if response.status_code != 200:
            print(f"Error: {response.text}")
        else:
            print("Success!")
    except Exception as e:
        print(f"Exception: {e}")
