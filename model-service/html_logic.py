import os
import json
import base64
import time
from typing import Dict, Any
from playwright.sync_api import sync_playwright
import google.generativeai as genai

def generate_poster_html(template_jsonl: Dict[str, Any], user_input: Dict[str, Any], gemini_api_key: str = None) -> str:
    """Generate HTML poster code using Gemini based on the user-provided prompt pattern"""
    
    if not gemini_api_key:
        gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    genai.configure(api_key=gemini_api_key)
    # Using Pro for complex HTML generation as suggested by user example
    model = genai.GenerativeModel('gemini-1.5-pro')

    prompt = f"""
Generate a poster HTML file based on this template and user data.

TEMPLATE DESIGN:
{json.dumps(template_jsonl, indent=2)}

USER DATA:
- Event Title: {user_input.get('event_title', 'Event Title')}
- Description: {user_input.get('event_description', '')}
- Speaker: {user_input.get('speaker_name', 'Speaker Name')}
- Title: {user_input.get('speaker_title', '')}
- Date: {user_input.get('date', 'Date TBD')}
- Time: {user_input.get('time', 'Time TBD')}
- Platform: {user_input.get('platform', 'Platform TBD')}
- Contact: {user_input.get('contact_email', '')}
- Website: {user_input.get('website', '')}
- Bullet Points: {json.dumps(user_input.get('bullet_points', []))}

REQUIREMENTS:
1. Create a 1080x1080px HTML container
2. Use template's exact colors: {template_jsonl.get('background', {}).get('colors', ['#8B5CF6', '#6B21A8'])}
3. Position all elements according to template layout
4. Replace ALL placeholder text with user data
5. Use inline CSS only
6. Include Google Fonts (Inter, Roboto, etc.)
7. Make it screenshot-ready

Output ONLY the complete HTML code, starting with <!DOCTYPE html>, no explanations.
"""
    
    try:
        response = model.generate_content(prompt)
        html_code = response.text
        
        # Extract HTML if wrapped in code blocks
        if '```html' in html_code:
            html_code = html_code.split('```html')[1].split('```')[0].strip()
        elif '```' in html_code:
            html_code = html_code.split('```')[1].split('```')[0].strip()
        
        return html_code
    except Exception as e:
        print(f"❌ Error generating HTML with Gemini: {e}")
        return f"<html><body><h1>Error generating poster</h1><p>{str(e)}</p></body></html>"

def render_html_to_image(html_code: str, output_path: str):
    """Render HTML to PNG using Playwright"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1080, 'height': 1080})
        
        # Load the HTML content
        page.set_content(html_code)
        
        # Wait for fonts and images to load
        time.sleep(2)
        
        # Take screenshot
        page.screenshot(path=output_path, full_page=True)
        browser.close()
    
    return output_path
