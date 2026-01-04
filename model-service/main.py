# model-service/main.py
import os
from dotenv import load_dotenv

# Load environment variables from .env file FIRST, before other imports
load_dotenv()

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from text_model import generate_layout_and_copy
from gemini_models import generate_imagen_background
from renderer import render_poster_bundle
from html_logic import generate_poster_html, render_html_to_image

app = FastAPI(
    title="Poster Generation Service",
    description="AI-powered poster generation service using Gemini",
    version="1.1.0"
)

# Allow disabling ML models for testing/development
ENABLE_ML_MODELS = os.getenv("ENABLE_ML_MODELS", "true").lower() == "true"

class PosterGenerationRequest(BaseModel):
    posterId: str
    templateId: str
    orientation: str
    style: dict
    vvip: dict | None = None
    guests: list[dict] = []
    event: dict
    sponsors: list[dict] = []
    outputs: list[str]
    geminiApiKey: str | None = None

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "model-service", "engine": "gemini"}

@app.post("/generate-poster")
def generate_poster(req: PosterGenerationRequest):
    try:
        # 1) Text Processing Model → Gemini Pro
        print(f"📝 Generating layout for poster {req.posterId}...")
        layout = generate_layout_and_copy(req, gemini_api_key=req.geminiApiKey)
        print(f"✅ Layout generated successfully for {req.posterId}. Elements: {len(layout.get('layout', {}).get('elements', []))}")

        if not ENABLE_ML_MODELS:
            # ML models disabled - create a simple background and render layout
            print("⚠️ ML models disabled, using simple background")
            from PIL import Image
            
            # Create a simple colored background based on style
            bg_color = "#FFFFFF" 
            if req.style and isinstance(req.style, dict):
                colors = req.style.get("colors", {})
                bg_color = colors.get("primary", colors.get("secondary", "#FFFFFF"))
            
            width, height = (1024, 1536) if req.orientation == "portrait" else (1536, 1024)
            template_img = Image.new('RGB', (width, height), color=bg_color)
            refined_img = template_img 
            
            # Render the poster with the simple background
            result = render_poster_bundle(req, layout, refined_img)
            
            return {
                "layout": layout,
                "poster": {
                    "baseImageUrl": result.base_image_url,
                    "compositedUrl": result.main_url,
                    "exports": result.exports,
                },
            }

        # 2) Background Generation Model → Gemini Imagen 3
        print(f"🎨 Generating background image with Imagen...")
        try:
            refined_img = generate_imagen_background(req, layout, gemini_api_key=req.geminiApiKey)
            print(f"✅ Background image generated")
        except Exception as e:
            print(f"⚠️ Error generating background image: {e}")
            from PIL import Image
            refined_img = Image.new('RGB', (1024, 1536), color='#FFFFFF')

        # 3) Renderer → PNG/PDF/social
        print(f"🖼️ Rendering poster bundle for {req.posterId}...")
        result = render_poster_bundle(req, layout, refined_img)
        print(f"✅ Poster bundle rendered successfully. URL: {result.main_url}")

        return {
            "layout": layout,
            "poster": {
                "baseImageUrl": result.base_image_url,
                "compositedUrl": result.main_url,
                "exports": result.exports,
            },
        }
    except Exception as e:
        error_msg = f"Error generating poster: {str(e)}"
        print(f"❌ {error_msg}")
        raise HTTPException(status_code=500, detail=error_msg)

class HtmlPosterRequest(BaseModel):
    template_id: int
    user_input: dict
    geminiApiKey: str | None = None

@app.post("/generate-poster-html")
def generate_poster_html_endpoint(req: HtmlPosterRequest):
    """New endpoint for HTML-based poster generation as requested by user"""
    try:
        # 1. Load the raw template JSONL
        template_jsonl = None
        templates_path = os.path.join(os.path.dirname(__file__), "templates_raw.jsonl")
        
        # Simple JSONL parser to find the correct ID
        if os.path.exists(templates_path):
            with open(templates_path, "r", encoding='utf-8') as f:
                for line in f:
                    try:
                        # Handle potential BOM or encoding issues
                        clean_line = line.strip().lstrip('\ufeff')
                        if not clean_line: continue
                        t = json.loads(clean_line)
                        if t.get("poster_id") == req.template_id:
                            template_jsonl = t
                            break
                    except:
                        continue
        
        if not template_jsonl:
            raise HTTPException(status_code=404, detail=f"Template {req.template_id} not found in raw templates")

        # 2. Generate HTML via Gemini
        print(f"📄 Generating HTML for template {req.template_id}...")
        html_code = generate_poster_html(template_jsonl, req.user_input, req.geminiApiKey)
        
        # 3. Render to Image
        timestamp = int(time.time() * 1000)
        output_filename = f"html_poster_{req.template_id}_{timestamp}.png"
        output_path = os.path.join("static", output_filename)
        os.makedirs("static", exist_ok=True)
        
        print(f"🖼️ Rendering HTML to {output_path}...")
        render_html_to_image(html_code, output_path)
        
        # 4. Copy to uploads
        PUBLIC_URL = os.getenv("PUBLIC_URL", "http://localhost:3001")
        import shutil
        uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
        os.makedirs(uploads_dir, exist_ok=True)
        shutil.copy2(output_path, os.path.join(uploads_dir, output_filename))
        
        final_url = f"{PUBLIC_URL}/uploads/{output_filename}"
        print(f"✅ HTML Poster generated: {final_url}")
        
        return {
            "html": html_code,
            "poster_url": final_url,
            "status": "success"
        }
    except Exception as e:
        import traceback
        print(f"❌ Error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

class RefineRequest(BaseModel):
    posterId: str
    prompt: str
    currentLayout: dict | None = None
    style: dict | None = None
    event: dict | None = None
    vvip: dict | None = None
    sponsors: list | None = None
    orientation: str | None = "portrait"
    groqApiKey: str | None = None

@app.post("/refine-poster")
def refine_poster(req: RefineRequest):
    try:
        # Check if currentLayout exists
        if not req.currentLayout:
            raise HTTPException(
                status_code=400,
                detail="Cannot refine poster: no layout found. Please generate the poster first."
            )
        
        print(f"🔄 Refining layout for poster {req.posterId} with prompt: '{req.prompt}'")
        
        # 1. Refine Layout
        from text_model import refine_layout
        new_layout = refine_layout(req.currentLayout, req.prompt, groq_api_key=req.groqApiKey)
        
        print(f"✅ Layout refinement completed")
        
        # 2. Re-render the poster with the new layout
        # We need to get the background image from the existing poster
        # For now, create a simple background (same as generation)
        from PIL import Image
        
        # Create background image (same dimensions as original)
        bg_color = "#FFFFFF"  # Default white
        if req.style and isinstance(req.style, dict):
            colors = req.style.get("colors", {})
            bg_color = colors.get("primary", colors.get("secondary", "#FFFFFF"))
        
        # Use dimensions based on orientation
        orientation = req.orientation or "portrait"
        if orientation == "portrait":
            width, height = 1024, 1536
        elif orientation == "landscape":
            width, height = 1536, 1024
        else:  # square or A4
            width, height = 1024, 1536
        
        refined_img = Image.new('RGB', (width, height), color=bg_color)
        
        # Re-render the poster with the new layout
        from renderer import render_poster_bundle
        
        # Create a mock request object for renderer with all necessary data
        class MockRequest:
            def __init__(self, poster_id, vvip=None, sponsors=None):
                self.posterId = poster_id
                self.vvip = vvip
                self.sponsors = sponsors
        
        mock_req = MockRequest(req.posterId, req.vvip, req.sponsors)
        result = render_poster_bundle(mock_req, new_layout, refined_img)
        
        print(f"✅ Poster re-rendered with refined layout")
        
        return {
            "layout": new_layout,
            "poster": {
                "baseImageUrl": result.base_image_url,
                "compositedUrl": result.main_url,
                "exports": result.exports,
            },
            "status": "refined"
        }
    except HTTPException:
        raise
    except Exception as e:
        error_msg = f"Error refining poster: {str(e)}"
        print(f"❌ {error_msg}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=error_msg)
