import requests
import os

key = "AIzaSyBkLUwLgBS5z16z2_aKdOCKo0S5JFoMc48"
url = f"https://generativelanguage.googleapis.com/v1beta/models?key={key}"

try:
    response = requests.get(url)
    if response.status_code == 200:
        models = response.json().get("models", [])
        for m in models:
            print(m.get("name"), "-", m.get("displayName"))
    else:
        print(f"Error {response.status_code}: {response.text}")
except Exception as e:
    print(f"Exception: {e}")
