# model-service/gemini_models.py
import os
import google.generativeai as genai
from PIL import Image
import io
from typing import Any, Dict

def generate_imagen_background(req, layout: Dict[str, Any], gemini_api_key: str | None = None) -> Image.Image:
    """Generate a background image using Gemini Imagen 3"""
    
    # Use provided API key, or fall back to environment variable
    if not gemini_api_key:
        gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if not gemini_api_key:
        print("⚠️ GEMINI_API_KEY not set for Imagen, using fallback")
        return Image.new('RGB', (1024, 1536), color='#FFFFFF')

    print(f"🎨 Generating background with Gemini Imagen 3...")
    
    # Configure Gemini
    genai.configure(api_key=gemini_api_key)
    
    # Robust model selection for Imagen
    try:
        available_models = [m.name for m in genai.list_models()]
        target_model = 'models/imagen-3.0-generate-001'
        if target_model not in available_models:
            # Try to find any imagen model
            target_model = next((m for m in available_models if 'imagen-3' in m), 
                               next((m for m in available_models if 'imagen' in m), 
                                    'models/imagen-3.0-generate-001'))
        print(f"🎨 Using Imagen model: {target_model}")
        imagen = genai.GenerativeModel(target_model)
    except Exception as e:
        print(f"⚠️ Error listing Imagen models: {e}")
        imagen = genai.GenerativeModel('imagen-3.0-generate-001')
    
    # Build prompt
    style_prompts = {
        "academic": "clean, white background, geometric shapes, scientific, minimal, professional",
        "church": "warm, glowing, spiritual, rays of light, soft gradients, golden accents",
        "corporate": "professional, dark blue and grey, tech, minimal, sleek, modern business",
        "party": "vibrant, neon, energetic, dark background, confetti, dynamic lighting",
        "minimal": "very clean, ample whitespace, soft pastel colors, modern art",
        "beige_professional": "clean professional background, soft beige cream color, minimal texture, elegant, corporate",
        "teal_gradient": "modern teal green gradient background, geometric pattern, professional webinar design"
    }
    
    style = req.style.get("background", "corporate") if hasattr(req, 'style') and isinstance(req.style, dict) else "corporate"
    if layout and "backgroundStyle" in layout:
        style = layout["backgroundStyle"]
    
    base_style = style_prompts.get(style, style_prompts["corporate"])
    orientation = req.orientation if hasattr(req, 'orientation') else "portrait"
    
    prompt = (
        f"Background image for a professional poster, {base_style}, "
        f"orientation {orientation}, "
        "no text, no people, abstract, high quality, graphic design, clean design"
    )

    try:
        # Imagen 3 generation
        # Note: The exact method name might vary slightly based on the latest SDK
        # but typically it's model.generate_content(prompt) for multimodal or a specific method
        response = imagen.generate_content(prompt)
        
        # Get the image from the response
        # Gemini responses with images typically contain them in the result object
        for part in response.candidates[0].content.parts:
            if part.inline_data:
                img_bytes = part.inline_data.data
                image = Image.open(io.BytesIO(img_bytes))
                print(f"✅ Background generated successfully with Imagen")
                return image
                
        raise Exception("No image found in Gemini response")
    except Exception as e:
        print(f"❌ Error generating image with Imagen: {e}")
        # Fallback to a simple colored background
        bg_color = "#FFFFFF"
        if req.style and isinstance(req.style, dict):
            colors = req.style.get("colors", {})
            bg_color = colors.get("primary", "#FFFFFF")
        
        width, height = (1024, 1536) if orientation == "portrait" else (1536, 1024)
        return Image.new('RGB', (width, height), color=bg_color)
