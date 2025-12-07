# model-service/text_model.py
import json
import os
from typing import Dict, Any
from openai import OpenAI
from dotenv import load_dotenv
from template_specs import get_template

# Load environment variables (in case imported directly)
load_dotenv()

# Groq API is OpenAI-compatible, so we can use the OpenAI SDK
# Groq API endpoint
GROQ_BASE_URL = "https://api.groq.com/openai/v1"

# Supported Groq models (from project requirements)
SUPPORTED_MODELS = [
    "qwen/qwen3-32b",
    "deepseek-r1-distill-llama-70b",
    "meta-llama/llama-4-maverick-17b-128e-instruct",
    "mistral-saba-24b"
]

# Default model
DEFAULT_MODEL = "qwen/qwen3-32b"

def generate_layout_and_copy(req) -> Dict[str, Any]:
    """Generate layout and copy using Groq API with template-based constraints"""
    
    # Get the template specification
    template = get_template(req.templateId)
    
    if not template:
        # Fallback to old behavior if template not found
        print(f"⚠️ Template '{req.templateId}' not found, using generic layout")
        return _generate_generic_layout(req)
    
    # Read API key inside function to ensure it's loaded from .env
    groq_api_key = os.getenv("GROQ_API_KEY")
    
    if not groq_api_key:
        print("⚠️ GROQ_API_KEY not set, using template-based fallback")
        return _generate_from_template(req, template)
    
    # Initialize Groq client (OpenAI-compatible)
    client = OpenAI(
        api_key=groq_api_key,
        base_url=GROQ_BASE_URL
    )
    
    # Updated system prompt that uses template specifications
    system_prompt = (
        f"You are an expert poster designer filling in a professional event poster template.\n"
        f"Template: {template['name']}\n"
        f"Description: {template['description']}\n\n"
        "You will receive:\n"
        "1. A template specification with predefined element positions and styles\n"
        "2. User-provided event data (title, description, speaker info, etc.)\n\n"
        "Your task:\n"
        "1. Fill in the template elements with the user's content\n"
        "2. You may slightly adjust fontSize (±0.3vw) if text is too long or short\n"
        "3. You may adjust element heights if content needs more/less space\n"
        "4. DO NOT change positions significantly - maintain the template design\n"
        "5. DO NOT change colors, fonts, or the overall structure\n\n"
        "Respond with JSON containing:\n"
        "{\n"
        '  "copy": {<refined/formatted strings if needed>},\n'
        '  "layout": {\n'
        '    "elements": [<array of elements with filled content>]\n'
        "  }\n"
        "}\n\n"
        "Each element must have: type, content, x, y, width, height, "
        "fontFamily, fontSize, color, textAlign, fontWeight, zIndex, objectFit (for images).\n"
        "Respond ONLY in JSON."
    )

    user_payload = {
        "template": template,
        "event": req.event,
        "vvip": req.vvip,
        "guests": req.guests,
        "sponsors": req.sponsors,
    }

    try:
        completion = client.chat.completions.create(
            model=DEFAULT_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": json.dumps(user_payload, indent=2)},
            ],
            temperature=0.3,  # Lower temperature for more consistent template adherence
            response_format={"type": "json_object"}
        )

        raw = completion.choices[0].message.content
        
        # Parse JSON response
        layout = json.loads(raw)
        
        # Validate response structure
        if "layout" not in layout:
            raise ValueError("Response missing required key: layout")
        
        return layout
    except json.JSONDecodeError as e:
        print(f"❌ JSON decode error: {e}. Using template fallback.")
        return _generate_from_template(req, template)
    except Exception as e:
        # Fallback to template-based generation if API fails
        print(f"❌ Error calling Groq API: {str(e)}. Using template fallback.")
        return _generate_from_template(req, template)


def _generate_from_template(req, template) -> Dict[str, Any]:
    """Generate layout directly from template spec without LLM"""
    elements = []
    
    for elem_spec in template["elements"]:
        element = {
            "type": elem_spec["type"],
            "x": elem_spec["position"]["x"],
            "y": elem_spec["position"]["y"],
            "width": elem_spec["size"]["width"],
            "height": elem_spec["size"]["height"],
            "zIndex": elem_spec["style"].get("zIndex", 10)
        }
        
        # Fill in content from placeholders
        placeholder = elem_spec.get("placeholder", "")
        content = _resolve_placeholder(placeholder, req)
        element["content"] = content
        
        # Add styling
        style = elem_spec["style"]
        if elem_spec["type"] == "text":
            element["fontFamily"] = style.get("fontFamily", "Inter")
            element["fontSize"] = style.get("fontSize", 2)
            element["color"] = style.get("color", "#000000")
            element["fontWeight"] = style.get("fontWeight", "normal")
            element["textAlign"] = style.get("textAlign", "left")
        elif elem_spec["type"] == "image":
            element["objectFit"] = style.get("objectFit", "cover")
        
        elements.append(element)
    
    return {
        "copy": {},
        "layout": {
            "elements": elements
        }
    }


def _resolve_placeholder(placeholder: str, req) -> str:
    """Resolve placeholder strings like {event.title} to actual values"""
    if not placeholder or not placeholder.startswith("{"):
        return placeholder
    
    # Remove braces
    path = placeholder.strip("{}")
    
    # Handle nested properties
    if "." in path:
        parts = path.split(".")
        obj = req
        
        for part in parts:
            # Handle array access like guests[0]
            if "[" in part:
                obj_name = part.split("[")[0]
                index = int(part.split("[")[1].split("]")[0])
                obj = getattr(obj, obj_name, [])[index] if hasattr(obj, obj_name) else {}
            else:
                obj = getattr(obj, part, {}) if hasattr(obj, part) else obj.get(part, "")
        
        return str(obj) if obj else ""
    
    return ""


def _generate_generic_layout(req) -> Dict[str, Any]:
    """Fallback generic layout for unknown templates"""
    return {
        "copy": {},
        "layout": {
            "elements": [
                {"type": "text", "content": req.event.get("title", "Event Title"), "x": 10, "y": 10, "width": 80, "height": 10, "fontSize": 4, "color": "#000000", "textAlign": "center", "fontWeight": "bold", "zIndex": 10, "fontFamily": "Inter"},
                {"type": "text", "content": req.vvip.get("name", "VVIP Name") if req.vvip else "", "x": 10, "y": 25, "width": 80, "height": 5, "fontSize": 2.5, "color": "#333333", "textAlign": "center", "fontWeight": "normal", "zIndex": 10, "fontFamily": "Inter"},
                {"type": "image", "content": req.vvip.get("portraitUrl", "") if req.vvip else "", "x": 30, "y": 35, "width": 40, "height": 40, "objectFit": "cover", "zIndex": 5},
                {"type": "text", "content": f"{req.event.get('date', '')} | {req.event.get('venue', '')}", "x": 10, "y": 80, "width": 80, "height": 5, "fontSize": 1.5, "color": "#555555", "textAlign": "center", "fontWeight": "normal", "zIndex": 10, "fontFamily": "Inter"}
            ]
        }
    }

def refine_layout(current_layout: Dict[str, Any], prompt: str) -> Dict[str, Any]:
    """Refine an existing layout based on user prompt"""
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key:
        raise ValueError("GROQ_API_KEY not set")

    client = OpenAI(api_key=groq_api_key, base_url=GROQ_BASE_URL)

    system_prompt = (
        "You are an expert poster designer. "
        "The user wants to tweak an existing poster layout.\n"
        "You will receive the current JSON layout and a user prompt (e.g., 'make the title bigger').\n"
        "Return the MODIFIED JSON layout. Do not remove elements unless asked. "
        "Maintain the same structure: { 'copy': ..., 'layout': { 'elements': [...] } }.\n"
        "Respond ONLY in JSON."
    )

    user_payload = {
        "currentLayout": current_layout,
        "prompt": prompt
    }

    try:
        completion = client.chat.completions.create(
            model=DEFAULT_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": json.dumps(user_payload)},
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        raw = completion.choices[0].message.content
        return json.loads(raw)
    except Exception as e:
        print(f"Error refining layout: {e}")
        # Return original if failure
        return current_layout
