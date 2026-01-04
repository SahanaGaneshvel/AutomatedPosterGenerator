import os
import json
import base64
from typing import Any, Dict
# try:
#     from playwright.sync_api import sync_playwright
# except ImportError:
#     sync_playwright = None

class RenderResult:
    def __init__(self, base_image_url: str, main_url: str, exports: Dict[str, str]):
        self.base_image_url = base_image_url
        self.main_url = main_url
        self.exports = exports

def render_poster_bundle(req, layout, refined_img) -> RenderResult:
    """
    Renders the poster using Playwright (if available) or returns mock URLs.
    """
    import shutil
    
    # Get the base URL for serving images (from environment or default)
    PUBLIC_URL = os.getenv("PUBLIC_URL", "http://localhost:3001")
    
    # 1. Save background image to disk (simulated upload)
    bg_filename = f"bg_{req.posterId}.png"
    bg_path = os.path.join("static", bg_filename)
    os.makedirs("static", exist_ok=True)
    refined_img.save(bg_path)
    
    # In a real app, upload to S3. Here we use a local path or data URI.
    # For the HTML template to load it, we might need a data URI or a served URL.
    # Let's convert to base64 for the template.
    with open(bg_path, "rb") as img_file:
        bg_b64 = base64.b64encode(img_file.read()).decode('utf-8')
    layout["backgroundUrl"] = f"data:image/png;base64,{bg_b64}"
    
    # Inject VVIP image if present (assuming it's a path or URL)
    # If it's a local path from the worker, we might need to read it.
    # For now, we'll assume the worker passed a path that is accessible or we use a placeholder.
    if req.vvip and "portraitUrl" in req.vvip:
         # In a real scenario, we'd handle the image path properly.
         pass

    # 2. Render poster by compositing layout elements onto background
    # Generate unique filename with timestamp for refined posters
    import time
    timestamp = int(time.time() * 1000)  # milliseconds
    output_filename = f"poster_{req.posterId}_{timestamp}.png"
    output_path = os.path.join("static", output_filename)
    
    # Use PIL to composite layout elements onto the background
    from PIL import Image, ImageDraw, ImageFont
    import requests
    from io import BytesIO
    
    # Register HEIC support if available
    try:
        from pillow_heif import register_heif_opener
        register_heif_opener()
        print("✅ HEIC support enabled via pillow-heif")
    except ImportError:
        print("⚠️ pillow-heif not available, HEIC images may not load")
    
    # Start with the background image
    poster_img = refined_img.copy()
    draw = ImageDraw.Draw(poster_img)
    
    # Get image dimensions for percentage calculations
    img_width, img_height = poster_img.size
    print(f"🖼️ Poster base image size: {img_width}x{img_height}")
    
    # Render layout elements if they exist
    # Layout structure: { "copy": {}, "layout": { "elements": [...] } }
    layout_data = layout.get("layout", layout)  # Handle both nested and flat structures
    if layout_data.get("elements"):
        elements = layout_data["elements"]
        # Sort by zIndex to render in correct order
        sorted_elements = sorted(elements, key=lambda x: x.get("zIndex", 10))
        
        for el in sorted_elements:
            # Calculate absolute positions from percentages
            x = int((el.get("x", 0) / 100) * img_width)
            y = int((el.get("y", 0) / 100) * img_height)
            width = int((el.get("width", 0) / 100) * img_width)
            height = int((el.get("height", 0) / 100) * img_height)
            
            if el.get("type") == "text":
                # Render text element
                text_content = str(el.get("content", ""))
                if not text_content:
                    continue
                
                # Get font properties
                font_size = int(el.get("fontSize", 2) * img_width / 100)  # Convert vw to pixels
                font_size = max(12, min(font_size, 200))  # Clamp between 12 and 200
                
                try:
                    # Try to load font, fallback to default
                    font_path = None
                    font_family = el.get("fontFamily", "Inter")
                    if "Inter" in font_family or "sans" in font_family.lower():
                        # Try common system fonts
                        for sys_font in [
                            "/System/Library/Fonts/Supplemental/Arial.ttf", 
                            "/System/Library/Fonts/Helvetica.ttc",
                            "C:\\Windows\\Fonts\\arial.ttf",
                            "C:\\Windows\\Fonts\\segoeui.ttf"
                        ]:
                            if os.path.exists(sys_font):
                                font_path = sys_font
                                break
                    elif "serif" in font_family.lower():
                        for sys_font in [
                            "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
                            "C:\\Windows\\Fonts\\times.ttf"
                        ]:
                            if os.path.exists(sys_font):
                                font_path = sys_font
                                break
                    
                    if font_path and os.path.exists(font_path):
                        print(f"🖋️ Loading font: {font_path} at size {font_size}")
                        font = ImageFont.truetype(font_path, font_size)
                    else:
                        print(f"⚠️ Font not found: {font_family}, falling back to default")
                        font = ImageFont.load_default()
                except Exception as fe:
                    print(f"❌ Font loading error: {fe}")
                    font = ImageFont.load_default()
                
                # Get text color
                color = el.get("color", "#000000")
                if color.startswith("#"):
                    color = color[1:]
                try:
                    text_color = tuple(int(color[i:i+2], 16) for i in (0, 2, 4))
                except:
                    text_color = (0, 0, 0)
                
                # Calculate text position based on alignment
                text_align = el.get("textAlign", "left")
                bbox = draw.textbbox((0, 0), text_content, font=font)
                text_width = bbox[2] - bbox[0]
                text_height = bbox[3] - bbox[1]
                
                if text_align == "center":
                    text_x = x + (width - text_width) // 2
                elif text_align == "right":
                    text_x = x + width - text_width
                else:
                    text_x = x
                
                # Center vertically in the element box
                text_y = y + (height - text_height) // 2
                
                # Draw text
                draw.text((text_x, text_y), text_content, fill=text_color, font=font)
                
            elif el.get("type") == "image":
                # Render image element
                img_url = el.get("content", "")
                print(f"🖼️ Processing image element: url={img_url[:80]}..., x={x}, y={y}, w={width}, h={height}")
                
                if not img_url or img_url == "VVIP_PLACEHOLDER" or img_url.strip() == "":
                    # Draw placeholder
                    print(f"⚠️ Image element has no URL, drawing placeholder")
                    placeholder_color = (200, 200, 200)
                    draw.rectangle([x, y, x + width, y + height], fill=placeholder_color)
                    draw.text((x + 10, y + 10), "Photo", fill=(100, 100, 100), font=ImageFont.load_default())
                else:
                    # Try to load and paste image
                    try:
                        img_data = None
                        
                        if img_url.startswith("http"):
                            response = requests.get(img_url, timeout=10)
                            if response.status_code == 200:
                                img_bytes = BytesIO(response.content)
                                img_data = Image.open(img_bytes)
                            else:
                                print(f"⚠️ HTTP {response.status_code} for image {img_url}")
                                raise Exception(f"HTTP {response.status_code}")
                        else:
                            # Local file path
                            if os.path.exists(img_url):
                                img_data = Image.open(img_url)
                            else:
                                print(f"⚠️ Image file not found: {img_url}")
                                raise FileNotFoundError(f"Image not found: {img_url}")
                        
                        if img_data:
                            # Apply EXIF orientation correction to display image as uploaded
                            try:
                                # Use ImageOps for automatic EXIF orientation correction (Pillow 6.0+)
                                from PIL import ImageOps
                                img_data = ImageOps.exif_transpose(img_data)
                                print(f"🔄 Applied EXIF orientation correction using ImageOps")
                            except (ImportError, AttributeError):
                                # Fallback for older Pillow versions or if ImageOps doesn't have exif_transpose
                                try:
                                    exif = img_data.getexif()
                                    if exif is not None:
                                        # Orientation tag is 274 (0x0112) in EXIF
                                        orientation = exif.get(274) or exif.get(0x0112)
                                        if orientation and orientation != 1:  # 1 = normal orientation
                                            # Rotate image based on EXIF orientation
                                            if orientation == 3:
                                                img_data = img_data.rotate(180, expand=True)
                                            elif orientation == 6:
                                                img_data = img_data.rotate(270, expand=True)
                                            elif orientation == 8:
                                                img_data = img_data.rotate(90, expand=True)
                                            print(f"🔄 Applied EXIF orientation correction: {orientation}")
                                except Exception as exif_err2:
                                    # If EXIF handling fails, continue without rotation
                                    pass  # Silently continue - image will display as-is
                            
                            # Resize image to fit element bounds
                            img_data = img_data.resize((width, height), Image.Resampling.LANCZOS)
                            
                            # Paste onto poster
                            if img_data.mode == "RGBA":
                                poster_img.paste(img_data, (x, y), img_data)
                            else:
                                poster_img.paste(img_data, (x, y))
                            print(f"✅ Successfully loaded and composited image: {img_url}")
                        else:
                            raise Exception("Failed to load image data")
                            
                    except Exception as e:
                        import traceback
                        error_details = traceback.format_exc()
                        print(f"⚠️ Could not load image {img_url}: {e}")
                        print(f"   Error details: {error_details[:500]}")  # First 500 chars of traceback
                        # Draw placeholder on error
                        placeholder_color = (200, 200, 200)
                        draw.rectangle([x, y, x + width, y + height], fill=placeholder_color)
                        draw.text((x + 10, y + 10), "Photo", fill=(100, 100, 100), font=ImageFont.load_default())
    
    # Save the composited poster
    poster_img.save(output_path)
    layout_data = layout.get("layout", layout)  # Handle both nested and flat structures
    elements_count = len(layout_data.get('elements', []))
    print(f"✅ Rendered poster with {elements_count} elements: {output_path}")
    
    # 3. Copy to uploads directory so it can be served by the backend
    # The backend serves /uploads directory at http://localhost:3001/uploads
    # Find the root uploads directory (parent of model-service)
    current_file_dir = os.path.dirname(os.path.abspath(__file__))
    # If we're in model-service/src/utils/renderer.py, go up 3 levels
    # If we're in model-service/renderer.py, go up 1 level
    if 'src' in current_file_dir:
        root_dir = os.path.dirname(os.path.dirname(os.path.dirname(current_file_dir)))
    else:
        root_dir = os.path.dirname(current_file_dir)
    
    uploads_dir = os.path.join(root_dir, "uploads")
    uploads_path = os.path.join(uploads_dir, output_filename)
    
    # Try to copy to uploads directory
    copy_success = False
    try:
        os.makedirs(uploads_dir, exist_ok=True)
        shutil.copy2(output_path, uploads_path)
        print(f"✅ Copied poster to uploads: {uploads_path}")
        copy_success = True
    except Exception as e:
        print(f"⚠️ Warning: Could not copy to uploads directory: {e}")
        print(f"   Attempted path: {uploads_path}")
        print(f"   Root directory: {root_dir}")
        print(f"   Current file dir: {current_file_dir}")
    
    # Return URLs - prefer uploads if copy succeeded, otherwise use static
    if copy_success:
        main_url = f"{PUBLIC_URL}/uploads/{output_filename}"
        base_image_url = f"{PUBLIC_URL}/uploads/{bg_filename}"
    else:
        # Fall back to serving from static directory
        print(f"⚠️ Using static directory URL: {PUBLIC_URL}/static/{output_filename}")
        main_url = f"{PUBLIC_URL}/static/{output_filename}"
        base_image_url = f"{PUBLIC_URL}/static/{bg_filename}"
    
    return RenderResult(
        base_image_url=base_image_url,
        main_url=main_url,
        exports={
            "web_png": main_url,
            "print_pdf": main_url.replace(".png", ".pdf")
        }
    )
