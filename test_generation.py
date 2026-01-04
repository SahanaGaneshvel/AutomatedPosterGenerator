import requests
import json
import os

url = "http://localhost:8000/generate-poster"
payload = {
    "posterId": "test-poster-1",
    "templateId": "figma-poster-4",
    "orientation": "portrait",
    "style": {"colors": {"primary": "#8B5CF6"}},
    "event": {
        "title": "Future of AI in Cybersecurity",
        "description": "Join us for an exclusive webinar on the impact of AI in modern cybersecurity.",
        "date": "20th Oct 2025",
        "time": "10:00 AM",
        "venue": "Zoom Online"
    },
    "guests": [
        {"name": "Alice Smith", "title": "Security Researcher", "photoUrl": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=60"}
    ],
    "outputs": ["web_png"]
}

# Add geminiApiKey if needed - let's assume it handles it from env
# payload["geminiApiKey"] = "YOUR_KEY" 

print(f"Sending request to {url}...")
try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print("✅ Success!")
        print(f"Generated Poster URL: {result.get('poster', {}).get('compositedUrl')}")
        
        # Save layout to file for inspection
        with open("test_layout_output.json", "w") as f:
            json.dump(result.get("layout"), f, indent=2)
        print("✅ Layout saved to test_layout_output.json")
    else:
        print(f"❌ Error: {response.text}")
except Exception as e:
    print(f"❌ Exception: {e}")
