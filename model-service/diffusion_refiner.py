# model-service/diffusion_refiner.py
import torch
from diffusers import StableDiffusionXLImg2ImgPipeline
from PIL import Image

# Lazy loading - only load model when first needed
_refiner = None
_device = None

def _get_refiner():
    """Lazy load the refiner on first use"""
    global _refiner, _device
    if _refiner is None:
        _device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading StableDiffusion XL Refiner pipeline on {_device}...")
        
        try:
            # Use torch_dtype in from_pretrained for proper dtype handling
            torch_dtype = torch.float16 if _device == "cuda" else torch.float32
            _refiner = StableDiffusionXLImg2ImgPipeline.from_pretrained(
                "stabilityai/stable-diffusion-xl-refiner-1.0",
                torch_dtype=torch_dtype,
                use_safetensors=True,
            ).to(_device)
            
            if _device == "cuda":
                try:
                    _refiner.enable_xformers_memory_efficient_attention()
                except Exception:
                    print("Warning: xformers not available, using default attention")
            print(f"✓ Refiner pipeline loaded on {_device}")
        except MemoryError as e:
            print(f"❌ MemoryError loading refiner: {e}")
            print("💡 Tip: Use ENABLE_ML_MODELS=false for testing, or use a GPU-enabled system")
            raise
        except Exception as e:
            print(f"❌ Error loading refiner: {e}")
            raise
    return _refiner

def refine_image(base_image: Image.Image) -> Image.Image:
    refiner = _get_refiner()  # Lazy load on first use
    # Light noise strength to preserve layout, add detail
    image = refiner(
        prompt="refine, increase clarity, sharp lines, print-ready poster, no new text",
        image=base_image,
        strength=0.25,
        num_inference_steps=20,
        guidance_scale=5.0,
    ).images[0]

    return image
