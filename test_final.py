import requests
import json

url = "http://localhost:8000/generate-poster"
payload = {
    "posterId": "final-test",
    "templateId": "figma-poster-4",
    "orientation": "portrait",
    "style": {"colors": {"primary": "#3B82F6"}},
    "event": {
        "title": "Quantum Computing 101",
        "description": "An introduction to the future of computing.",
        "date": "15th Nov 2025",
        "time": "2:00 PM",
        "venue": "Science Center"
    },
    "guests": [
        {"name": "Dr. Quantum", "title": "Theoretical Physicist", "photoUrl": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=60"}
    ],
    "outputs": ["web_png"]
}

print(f"Sending final test request to {url}...")
try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print("✅ Final Test Success!")
        print(f"Generated Poster URL: {result.get('poster', {}).get('compositedUrl')}")
        with open("final_layout_output.json", "w") as f:
            json.dump(result.get("layout"), f, indent=2)
    else:
        print(f"❌ Error: {response.text}")
except Exception as e:
    print(f"❌ Exception: {e}")
