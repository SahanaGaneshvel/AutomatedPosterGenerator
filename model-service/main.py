# model-service/main.py
import os
from dotenv import load_dotenv

# Load environment variables from .env file FIRST, before other imports
load_dotenv()

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from text_model import generate_layout_and_copy
from diffusion_templates import generate_template_frame
from diffusion_refiner import refine_image
from renderer import render_poster_bundle

app = FastAPI(
    title="Poster Generation Service",
    description="AI-powered poster generation service",
    version="1.0.0"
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

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "model-service"}

@app.post("/generate-poster")
def generate_poster(req: PosterGenerationRequest):
    try:
        # 1) Text Processing Model → LLM
        layout = generate_layout_and_copy(req)

        if not ENABLE_ML_MODELS:
            # Return mock response when ML models are disabled
            return {
                "layout": layout,
                "poster": {
                    "baseImageUrl": "https://example.com/base.jpg",
                    "compositedUrl": "https://example.com/main.png",
                    "exports": {
                        "web_png": "https://example.com/web.png",
                        "print_pdf": "https://example.com/print.pdf",
                    },
                },
            }

        # 2) Template Generating Model → SDXL base
        template_img = generate_template_frame(req, layout)

        # 3) Image Processing Model → SDXL refiner
        refined_img = refine_image(template_img)

        # 4) Renderer → PNG/PDF/social
        result = render_poster_bundle(req, layout, refined_img)

        return {
            "layout": layout,
            "poster": {
                "baseImageUrl": result.base_image_url,
                "compositedUrl": result.main_url,
                "exports": result.exports,
            },
        }
    except MemoryError as e:
        raise HTTPException(
            status_code=507,
            detail=f"Insufficient memory to load models. Consider using ENABLE_ML_MODELS=false for testing, or use a GPU-enabled system. Error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating poster: {str(e)}"
        )

class RefineRequest(BaseModel):
    posterId: str
    prompt: str
    currentLayout: dict
    style: dict
    event: dict

@app.post("/refine-poster")
def refine_poster(req: RefineRequest):
    try:
        # 1. Refine Layout
        from text_model import refine_layout
        new_layout = refine_layout(req.currentLayout, req.prompt)
        
        # 2. Re-render (using existing background if possible, or just re-compositing)
        # For simplicity, we assume we just re-render the HTML part on top of the existing background
        # But we need the background image. In a real app, we'd fetch it from S3.
        # Here we might need to regenerate it or assume it's locally available.
        
        # Let's just return the new layout for now, and the frontend can trigger a re-render
        # or we can re-run the renderer.
        
        # Mocking re-render for now
        return {
            "layout": new_layout,
            "status": "refined"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
