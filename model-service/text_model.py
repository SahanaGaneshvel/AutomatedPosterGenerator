# model-service/text_model.py
import json
import os
import re
from typing import Dict, Any
from dotenv import load_dotenv
from template_specs import get_template

# Load environment variables (in case imported directly)
load_dotenv()

import google.generativeai as genai

def extract_json(text: str) -> Dict[str, Any]:
    """Robustly extract JSON from a string that might contain markdown or text wrapper"""
    try:
        # Try direct parse first
        return json.loads(text)
    except json.JSONDecodeError:
        # Search for first { and last }
        start = text.find('{')
        end = text.rfind('}')
        if start != -1 and end != -1:
            json_str = text[start:end+1]
            try:
                return json.loads(json_str)
            except json.JSONDecodeError as e:
                print(f"❌ Failed to parse extracted JSON: {e}")
                print(f"Raw suspect: {json_str}")
                raise
        else:
            print(f"❌ No JSON structure found in response: {text[:200]}...")
            raise ValueError("No JSON found in Gemini output")

def generate_layout_and_copy(req, gemini_api_key: str | None = None) -> Dict[str, Any]:
    """Generate layout and copy using Gemini Pro with template-based constraints"""
    
    # Map frontend template IDs to backend template IDs
    template_id_mapping = {
        "figma-poster-4": "business_webinar_dual",
        "figma-poster-5": "business_event_speaker"
        # Add more mappings as needed
    }
    
    # Map the template ID if needed
    backend_template_id = template_id_mapping.get(req.templateId, req.templateId)
    
    # Get the template specification
    template = get_template(backend_template_id)
    
    if not template:
        print(f"⚠️ Template '{req.templateId}' (mapped to '{backend_template_id}') not found, using generic layout")
        return _generate_generic_layout(req)
    
    # Use provided API key, or fall back to environment variable
    if not gemini_api_key:
        gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if not gemini_api_key:
        print("⚠️ GEMINI_API_KEY not set, using template-based fallback")
        return _generate_from_template(req, template)
    
    print(f"✅ Using Gemini API, making request to generate layout...")
    
    # Configure Gemini
    genai.configure(api_key=gemini_api_key)
    
    # Robust model selection
    try:
        available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        target_model = 'models/gemini-1.5-flash'
        if target_model not in available_models:
            target_model = next((m for m in available_models if '1.5-flash' in m), 
                               next((m for m in available_models if 'flash' in m), 
                                    available_models[0] if available_models else 'models/gemini-1.5-flash'))
        print(f"🤖 Using Gemini model: {target_model}")
        model = genai.GenerativeModel(target_model, generation_config={"response_mime_type": "application/json"})
    except Exception as e:
        print(f"⚠️ Error listing models: {e}")
        model = genai.GenerativeModel('gemini-1.5-flash', generation_config={"response_mime_type": "application/json"})
    
    # Load few-shot examples for better design quality
    examples_str = ""
    try:
        examples_path = os.path.join(os.path.dirname(__file__), "design_examples.json")
        if os.path.exists(examples_path):
            with open(examples_path, "r") as f:
                examples = json.load(f)
                # Take first 2 examples to avoid prompt bloat
                examples_str = "Here are some examples of high-quality professional layouts for inspiration:\n"
                for i, ex in enumerate(examples[:2]):
                    examples_str += f"Example {i+1} ({ex['title']}):\n{json.dumps(ex['layout'], indent=2)}\n\n"
    except Exception as e:
        print(f"⚠️ Could not load design examples: {e}")

    system_prompt = (
        f"You are an expert poster designer filling in a professional event poster template.\n"
        f"Template: {template['name']}\n"
        f"Description: {template['description']}\n\n"
        "You will receive:\n"
        "1. A template specification with predefined element positions and styles\n"
        "2. User-provided event data (title, description, speaker info, sponsors, etc.)\n\n"
        f"{examples_str}"
        "Your task:\n"
        "1. **REPLICATE THE DESIGN PATTERN**: Look at the provided examples and use the EXACT SAME layout structure (relative positions, sizing, and alignment).\n"
        "2. **USER CONTENT ONLY**: Replace the example content with the user's data provided below, but DO NOT change the visual arrangement.\n"
        "3. **DESIGN CONSISTENCY**: If an example shows a headline at (x:10, y:12), and the user provides a title, place that title at (x:10, y:12).\n"
        "4. **TYPOGRAPHY**: Maintain the same fontWeight and color schemes as seen in the high-quality examples.\n"
        "5. **IMAGE PLACEMENT**: Use the same image proportions and positions as the examples for guest portraits.\n"
        "6. **NO INNOVATION**: Do not try to create a new layout. Your goal is to map user data into the proven professional designs provided in the examples.\n\n"
        "Respond with JSON containing:\n"
        "{\n"
        '  "copy": {<refined/formatted strings if needed>},\n'
        '  "layout": {\n'
        '    "elements": [<array of elements with filled content>]\n'
        "  }\n"
        "}\n"
        "Each element must have: type, content, x, y, width, height, "
        "fontFamily, fontSize, color, textAlign, fontWeight, zIndex, objectFit (for images).\n"
        "For sponsor logos: type='image', content=<logoUrl from sponsors array>, position them at bottom (y=80-95).\n"
    )

    user_payload = {
        "template": template,
        "event": req.event,
        "vvip": req.vvip,
        "guests": req.guests,
        "sponsors": req.sponsors,
    }

    try:
        prompt = f"{system_prompt}\n\nUser Data:\n{json.dumps(user_payload, indent=2)}"
        response = model.generate_content(prompt)
        
        # Log raw output for debugging
        print(f"🤖 [Gemini RAW OUTPUT]:\n{response.text}")
        
        # Robustly parse JSON response
        layout = extract_json(response.text)
        
        if "layout" not in layout:
            raise ValueError("Response missing required key: layout")
        
        # Post-process: Ensure sponsor logos are included if provided
        if req.sponsors and isinstance(req.sponsors, list):
            layout_elements = layout.get("layout", {}).get("elements", [])
            existing_sponsor_urls = set()
            for el in layout_elements:
                if el.get("type") == "image":
                    content = el.get("content", "")
                    for sponsor in req.sponsors:
                        if sponsor.get("logoUrl") and sponsor.get("logoUrl") in content:
                            existing_sponsor_urls.add(sponsor.get("logoUrl"))
            
            for sponsor in req.sponsors:
                logo_url = sponsor.get("logoUrl")
                if logo_url and logo_url not in existing_sponsor_urls:
                    num_sponsors_with_logos = len([s for s in req.sponsors if s.get("logoUrl")])
                    sponsor_width = min(20, 80 / num_sponsors_with_logos) if num_sponsors_with_logos > 0 else 20
                    sponsor_index = [s.get("logoUrl") for s in req.sponsors].index(logo_url)
                    x_pos = 10 + (sponsor_index * sponsor_width)
                    
                    layout_elements.append({
                        "type": "image",
                        "content": logo_url,
                        "x": x_pos,
                        "y": 90,
                        "width": sponsor_width - 1,
                        "height": 8,
                        "objectFit": "contain",
                        "zIndex": 10
                    })
        
        print("✅ Layout generated successfully from Gemini")
        return layout
    except Exception as e:
        print(f"❌ Error calling Gemini: {str(e)}. Using template fallback.")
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
                try:
                    obj_name = part.split("[")[0]
                    index = int(part.split("[")[1].split("]")[0])
                    arr = getattr(obj, obj_name, [])
                    if isinstance(arr, list) and index < len(arr):
                        obj = arr[index]
                    else:
                        obj = {}
                except (IndexError, ValueError, KeyError):
                    obj = {}
            else:
                if hasattr(obj, part):
                    obj = getattr(obj, part, "")
                elif isinstance(obj, dict):
                    obj = obj.get(part, "")
                else:
                    obj = ""
        
        return str(obj) if obj and not isinstance(obj, (dict, list)) else ""
    
    return ""


def _generate_generic_layout(req) -> Dict[str, Any]:
    """Fallback generic layout for unknown templates"""
    elements = [
        {"type": "text", "content": req.event.get("title", "Event Title"), "x": 10, "y": 10, "width": 80, "height": 10, "fontSize": 4, "color": "#000000", "textAlign": "center", "fontWeight": "bold", "zIndex": 10, "fontFamily": "Inter"},
        {"type": "text", "content": req.vvip.get("name", "VVIP Name") if req.vvip else "", "x": 10, "y": 25, "width": 80, "height": 5, "fontSize": 2.5, "color": "#333333", "textAlign": "center", "fontWeight": "normal", "zIndex": 10, "fontFamily": "Inter"},
        {"type": "image", "content": req.vvip.get("portraitUrl", "") if req.vvip else "", "x": 30, "y": 35, "width": 40, "height": 40, "objectFit": "cover", "zIndex": 5},
        {"type": "text", "content": f"{req.event.get('date', '')} | {req.event.get('venue', '')}", "x": 10, "y": 80, "width": 80, "height": 5, "fontSize": 1.5, "color": "#555555", "textAlign": "center", "fontWeight": "normal", "zIndex": 10, "fontFamily": "Inter"}
    ]
    
    # Add sponsor logos if provided
    if req.sponsors and isinstance(req.sponsors, list):
        sponsor_width = 80 / len(req.sponsors)  # Divide width among sponsors
        for i, sponsor in enumerate(req.sponsors):
            if sponsor.get("logoUrl"):
                x_pos = 10 + (i * sponsor_width)
                elements.append({
                    "type": "image",
                    "content": sponsor.get("logoUrl", ""),
                    "x": x_pos,
                    "y": 90,
                    "width": sponsor_width - 2,  # Small gap between logos
                    "height": 8,
                    "objectFit": "contain",
                    "zIndex": 10
                })
                print(f"✅ Added sponsor logo element: {sponsor.get('name', 'Unknown')} at x={x_pos}")
    
    return {
        "copy": {},
        "layout": {
            "elements": elements
        }
    }

def _simplify_layout_for_refinement(layout: Dict[str, Any]) -> Dict[str, Any]:
    """Simplify layout to reduce token count - keep only essential properties"""
    simplified = {"copy": layout.get("copy", {}), "layout": {"elements": []}}
    
    elements = layout.get("layout", layout).get("elements", [])
    for el in elements:
        # Only keep essential properties for refinement
        simplified_el = {
            "type": el.get("type"),
            "content": el.get("content", "")[:100] if el.get("content") else "",  # Truncate long content
        }
        
        # Add position and size
        if "x" in el:
            simplified_el["x"] = el["x"]
        if "y" in el:
            simplified_el["y"] = el["y"]
        if "width" in el:
            simplified_el["width"] = el["width"]
        if "height" in el:
            simplified_el["height"] = el["height"]
        
        # Add text-specific properties
        if el.get("type") == "text":
            if "fontSize" in el:
                simplified_el["fontSize"] = el["fontSize"]
            if "color" in el:
                simplified_el["color"] = el["color"]
            if "textAlign" in el:
                simplified_el["textAlign"] = el["textAlign"]
            if "fontWeight" in el:
                simplified_el["fontWeight"] = el["fontWeight"]
            if "fontFamily" in el:
                simplified_el["fontFamily"] = el["fontFamily"]
        
        # Add image-specific properties
        if el.get("type") == "image":
            if "objectFit" in el:
                simplified_el["objectFit"] = el["objectFit"]
        
        if "zIndex" in el:
            simplified_el["zIndex"] = el["zIndex"]
        
        simplified["layout"]["elements"].append(simplified_el)
    
    return simplified

def refine_layout(current_layout: Dict[str, Any], prompt: str, gemini_api_key: str | None = None) -> Dict[str, Any]:
    """Refine an existing layout based on user prompt using Gemini Pro"""
    
    # Handle "give as it is" or similar prompts - return layout unchanged
    prompt_lower = prompt.lower().strip()
    no_change_prompts = ["give as it is", "keep it as is", "no changes", "leave it", "as is", "no tweak", "give the poster as it is", "give it as it is"]
    if any(phrase in prompt_lower for phrase in no_change_prompts):
        print("ℹ️ User requested no changes, returning layout as-is")
        return current_layout
    
    # Use provided API key, or fall back to environment variable
    if not gemini_api_key:
        gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if not gemini_api_key:
        print("⚠️ GEMINI_API_KEY not set for refinement, returning layout as-is")
        return current_layout

    print(f"✅ Using Gemini API for layout refinement...")
    
    # Configure Gemini
    genai.configure(api_key=gemini_api_key)
    
    # Robust model selection
    try:
        available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        target_model = 'models/gemini-1.5-flash'
        if target_model not in available_models:
            target_model = next((m for m in available_models if '1.5-flash' in m), 
                               next((m for m in available_models if 'flash' in m), 
                                    available_models[0] if available_models else 'models/gemini-1.5-flash'))
        model = genai.GenerativeModel(target_model, generation_config={"response_mime_type": "application/json"})
    except Exception as e:
        model = genai.GenerativeModel('gemini-1.5-flash', generation_config={"response_mime_type": "application/json"})

    system_prompt = (
        "You are an expert poster designer. "
        "The user wants to tweak an existing poster layout.\n"
        "You will receive the current JSON layout and a user prompt.\n\n"
        "IMPORTANT INSTRUCTIONS:\n"
        "1. Return the MODIFIED JSON layout based on the user's prompt\n"
        "2. Do NOT remove elements unless explicitly asked\n"
        "3. Maintain the same structure: { 'copy': {}, 'layout': { 'elements': [...] } }\n"
        "4. When modifying elements:\n"
        "   - For size changes: adjust 'fontSize' (for text) or 'width'/'height' (for images)\n"
        "   - For color changes: modify 'color' field (use hex format like '#0000FF')\n"
        "   - For position changes: modify 'x' and 'y' values (percentages 0-100)\n"
        "   - For font changes: modify 'fontFamily' or 'fontWeight'\n"
        "5. Keep all existing elements - only modify the properties requested\n"
    )

    user_payload = {
        "currentLayout": current_layout,
        "prompt": prompt
    }

    try:
        prompt_text = f"{system_prompt}\n\nCurrent Layout and Prompt:\n{json.dumps(user_payload)}"
        response = model.generate_content(prompt_text)
        
        # Log raw output for debugging
        print(f"🤖 [Gemini RAW OUTPUT (Refine)]:\n{response.text}")
        
        # Robustly parse JSON response
        refined_layout = extract_json(response.text)
        print("✅ Layout refinement completed via Gemini")
        return refined_layout
    except Exception as e:
        print(f"❌ Error refining layout with Gemini: {e}")
        return current_layout
