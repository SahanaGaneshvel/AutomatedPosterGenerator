# model-service/diffusion_templates.py
import torch
from diffusers import StableDiffusionXLPipeline
from PIL import Image
from typing import Any, Dict

# Lazy loading - only load model when first needed
_pipe = None
_device = None

def _get_pipe():
    """Lazy load the pipeline on first use"""
    global _pipe, _device
    if _pipe is None:
        _device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading StableDiffusion XL Base pipeline on {_device}...")
        
        try:
            # Use torch_dtype in from_pretrained for proper dtype handling
            torch_dtype = torch.float16 if _device == "cuda" else torch.float32
            _pipe = StableDiffusionXLPipeline.from_pretrained(
                "stabilityai/stable-diffusion-xl-base-1.0",
                torch_dtype=torch_dtype,
                use_safetensors=True,
            ).to(_device)
            
            if _device == "cuda":
                try:
                    _pipe.enable_xformers_memory_efficient_attention()
                except Exception:
                    print("Warning: xformers not available, using default attention")
            print(f"✓ Base pipeline loaded on {_device}")
        except MemoryError as e:
            print(f"❌ MemoryError loading pipeline: {e}")
            print("💡 Tip: Use ENABLE_ML_MODELS=false for testing, or use a GPU-enabled system")
            raise
        except Exception as e:
            print(f"❌ Error loading pipeline: {e}")
            raise
    return _pipe

def build_prompt(req, layout) -> str:
    style_prompts = {
        "academic": "clean, white background, geometric shapes, scientific, minimal, high resolution, 4k, professional",
        "church": "warm, glowing, spiritual, rays of light, soft gradients, golden accents, divine, 4k",
        "corporate": "professional, dark blue and grey, tech, minimal, sleek, modern business, 4k",
        "party": "vibrant, neon, energetic, dark background, confetti, dynamic lighting, 4k",
        "minimal": "very clean, ample whitespace, soft pastel colors, modern art, 4k",
        "beige_professional": "clean professional background, soft beige cream color, minimal texture, elegant, corporate, high quality, 4k",
        "teal_gradient": "modern teal green gradient background, geometric pattern, professional webinar design, dots corner decorations, clean corporate, 4k"
    }
    
    # Get style from req.style dict or layout background
    style = req.style.get("background", "corporate") if hasattr(req, 'style') and isinstance(req.style, dict) else "corporate"
    
    # Override with template-specific background if available
    if layout and "backgroundStyle" in layout:
        style = layout["backgroundStyle"]
    
    base_prompt = style_prompts.get(style, style_prompts["corporate"])
    
    orientation = req.orientation if hasattr(req, 'orientation') else "portrait"
    
    return (
        f"Background image for a poster, {base_prompt}, "
        f"orientation {orientation}, "
        "no text, no people, abstract, high quality, graphic design"
    )

def generate_template_frame(req, layout) -> Image.Image:
    pipe = _get_pipe()  # Lazy load on first use
    prompt = build_prompt(req, layout)
    # choose resolution based on orientation
    if req.orientation == "portrait":
        width, height = 1024, 1536
    elif req.orientation == "landscape":
        width, height = 1536, 1024
    else:  # square
        width, height = 1024, 1024

    image = pipe(
        prompt=prompt,
        num_inference_steps=30,
        guidance_scale=7.0,
        width=width,
        height=height,
    ).images[0]

    return image
