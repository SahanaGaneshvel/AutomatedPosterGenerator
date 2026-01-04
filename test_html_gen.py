import requests
import json

url = "http://localhost:8000/generate-poster-html"
payload = {
    "template_id": 2,
    "user_input": {
        "event_title": "Advanced Cybersecurity Strategies",
        "event_description": "Learn cutting-edge techniques for protecting your organization",
        "speaker_name": "Dr. Emily Chen",
        "speaker_title": "Chief Security Officer, CyberDefense Inc.",
        "date": "March 15, 2026",
        "time": "2:00 PM - 4:00 PM",
        "platform": "LIVE via Zoom",
        "organization": "Tech Security Alliance",
        "contact_email": "register@techsec.com",
        "website": "www.techsec.com",
        "bullet_points": [
            "Zero-trust architecture implementation",
            "AI-powered threat detection",
            "Incident response protocols",
            "Compliance and governance frameworks"
        ]
    }
}

print(f"Sending HTML Generation test request to {url}...")
try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        result = response.json()
        print("✅ HTML Generation Success!")
        print(f"Generated Poster URL: {result.get('poster_url')}")
        with open("test_poster_output.html", "w", encoding='utf-8') as f:
            f.write(result.get("html"))
        print("✅ HTML saved to test_poster_output.html")
    else:
        print(f"❌ Error: {response.text}")
except Exception as e:
    print(f"❌ Exception: {e}")
