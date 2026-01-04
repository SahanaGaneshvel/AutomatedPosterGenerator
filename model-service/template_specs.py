# model-service/template_specs.py
"""
Template specifications for professional event posters.
Each template defines the exact layout structure, positioning, and styling.
"""

TEMPLATES = {
    "business_event_speaker": {
        "name": "Business Event - Speaker Spotlight",
        "orientation": "portrait",
        "description": "Professional event featuring a single keynote speaker",
        "background": {
            "colors": ["#F5F1E8", "#EDE9E0"],
            "style": "beige_professional",
            "diffusion_prompt": "clean professional background, soft beige cream color, minimal texture, elegant, corporate, high quality, 4k"
        },
        "elements": [
            {
                "id": "headline",
                "type": "text",
                "placeholder": "{event.title}",
                "position": {"x": 5, "y": 5},
                "size": {"width": 50, "height": 15},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 5,
                    "color": "#1A1A1A",
                    "fontWeight": "800",
                    "textAlign": "left",
                    "zIndex": 10
                }
            },
            {
                "id": "description",
                "type": "text",
                "placeholder": "{event.description}",
                "position": {"x": 5, "y": 22},
                "size": {"width": 50, "height": 12},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.8,
                    "color": "#333333",
                    "fontWeight": "normal",
                    "textAlign": "left",
                    "lineHeight": 1.6,
                    "zIndex": 10
                }
            },
            {
                "id": "speaker_photo",
                "type": "image",
                "placeholder": "{vvip.portraitUrl}",
                "position": {"x": 55, "y": 15},
                "size": {"width": 40, "height": 60},
                "style": {
                    "objectFit": "cover",
                    "zIndex": 5
                }
            },
            {
                "id": "speaker_name",
                "type": "text",
                "placeholder": "{vvip.name}",
                "position": {"x": 5, "y": 52},
                "size": {"width": 40, "height": 8},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 3,
                    "color": "#FFFFFF",
                    "fontWeight": "700",
                    "textAlign": "center",
                    "backgroundColor": "#1A1A1A",
                    "padding": "2%",
                    "zIndex": 10
                }
            },
            {
                "id": "speaker_role",
                "type": "text",
                "placeholder": "{vvip.title}",
                "position": {"x": 5, "y": 61},
                "size": {"width": 40, "height": 5},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.5,
                    "color": "#666666",
                    "fontWeight": "normal",
                    "textAlign": "center",
                    "zIndex": 10
                }
            },
            {
                "id": "event_date",
                "type": "text",
                "placeholder": "{event.date}",
                "position": {"x": 5, "y": 70},
                "size": {"width": 20, "height": 6},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 2.5,
                    "color": "#1A1A1A",
                    "fontWeight": "700",
                    "textAlign": "left",
                    "zIndex": 10
                }
            },
            {
                "id": "event_time",
                "type": "text",
                "placeholder": "{event.time}",
                "position": {"x": 5, "y": 77},
                "size": {"width": 25, "height": 5},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 2,
                    "color": "#333333",
                    "fontWeight": "normal",
                    "textAlign": "left",
                    "zIndex": 10
                }
            },
            {
                "id": "website",
                "type": "text",
                "placeholder": "{event.website}",
                "position": {"x": 5, "y": 90},
                "size": {"width": 40, "height": 4},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.5,
                    "color": "#666666",
                    "fontWeight": "normal",
                    "textAlign": "left",
                    "zIndex": 10
                }
            }
        ]
    },
    
    "business_webinar_dual": {
        "name": "Business Webinar - Dual Speakers",
        "orientation": "portrait",
        "description": "Webinars and panel discussions with two speakers",
        "background": {
            "colors": ["#1B7274", "#0D4A4C", "#6FD5D8"],
            "style": "teal_gradient",
            "diffusion_prompt": "modern teal green gradient background, geometric pattern, professional webinar design, dots corner decorations, clean corporate, 4k"
        },
        "elements": [
            {
                "id": "category_badge",
                "type": "text",
                "placeholder": "BUSINESS WEBINAR",
                "position": {"x": 25, "y": 3},
                "size": {"width": 50, "height": 6},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.8,
                    "color": "#1A1A1A",
                    "fontWeight": "700",
                    "textAlign": "center",
                    "backgroundColor": "#B8E986",
                    "borderRadius": "20px",
                    "zIndex": 10
                }
            },
            {
                "id": "headline",
                "type": "text",
                "placeholder": "{event.title}",
                "position": {"x": 10, "y": 12},
                "size": {"width": 80, "height": 12},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 5,
                    "color": "#FFFFFF",
                    "fontWeight": "800",
                    "textAlign": "center",
                    "textTransform": "uppercase",
                    "zIndex": 10
                }
            },
            {
                "id": "description",
                "type": "text",
                "placeholder": "{event.description}",
                "position": {"x": 10, "y": 26},
                "size": {"width": 80, "height": 10},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.6,
                    "color": "#FFFFFF",
                    "fontWeight": "normal",
                    "textAlign": "center",
                    "lineHeight": 1.5,
                    "zIndex": 10
                }
            },
            {
                "id": "speaker1_photo",
                "type": "image",
                "placeholder": "{guests[0].photoUrl}",
                "position": {"x": 15, "y": 40},
                "size": {"width": 30, "height": 30},
                "style": {
                    "objectFit": "cover",
                    "borderRadius": "50%",
                    "border": "4px solid #FFFFFF",
                    "zIndex": 5
                }
            },
            {
                "id": "speaker2_photo",
                "type": "image",
                "placeholder": "{guests[1].photoUrl}",
                "position": {"x": 55, "y": 40},
                "size": {"width": 30, "height": 30},
                "style": {
                    "objectFit": "cover",
                    "borderRadius": "50%",
                    "border": "4px solid #FFFFFF",
                    "zIndex": 5
                }
            },
            {
                "id": "speaker1_name",
                "type": "text",
                "placeholder": "{guests[0].name}",
                "position": {"x": 10, "y": 72},
                "size": {"width": 35, "height": 8},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 2,
                    "color": "#1A1A1A",
                    "fontWeight": "700",
                    "textAlign": "center",
                    "backgroundColor": "#B8E986",
                    "borderRadius": "30px",
                    "padding": "2%",
                    "zIndex": 10
                }
            },
            {
                "id": "speaker1_role",
                "type": "text",
                "placeholder": "{guests[0].title}",
                "position": {"x": 10, "y": 81},
                "size": {"width": 35, "height": 5},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.4,
                    "color": "#1A1A1A",
                    "fontWeight": "normal",
                    "textAlign": "center",
                    "backgroundColor": "#B8E986",
                    "borderRadius": "20px",
                    "zIndex": 10
                }
            },
            {
                "id": "speaker2_name",
                "type": "text",
                "placeholder": "{guests[1].name}",
                "position": {"x": 55, "y": 72},
                "size": {"width": 35, "height": 8},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 2,
                    "color": "#1A1A1A",
                    "fontWeight": "700",
                    "textAlign": "center",
                    "backgroundColor": "#B8E986",
                    "borderRadius": "30px",
                    "padding": "2%",
                    "zIndex": 10
                }
            },
            {
                "id": "speaker2_role",
                "type": "text",
                "placeholder": "{guests[1].title}",
                "position": {"x": 55, "y": 81},
                "size": {"width": 35, "height": 5},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.4,
                    "color": "#1A1A1A",
                    "fontWeight": "normal",
                    "textAlign": "center",
                    "backgroundColor": "#B8E986",
                    "borderRadius": "20px",
                    "zIndex": 10
                }
            },
            {
                "id": "date_time",
                "type": "text",
                "placeholder": "{event.date} | {event.time}",
                "position": {"x": 15, "y": 88},
                "size": {"width": 70, "height": 6},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 2,
                    "color": "#1A1A1A",
                    "fontWeight": "700",
                    "textAlign": "center",
                    "backgroundColor": "#FFFFFF",
                    "borderRadius": "25px",
                    "zIndex": 10
                }
            },
            {
                "id": "location",
                "type": "text",
                "placeholder": "{event.venue}",
                "position": {"x": 15, "y": 94},
                "size": {"width": 70, "height": 3},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.3,
                    "color": "#FFFFFF",
                    "fontWeight": "normal",
                    "textAlign": "center",
                    "zIndex": 10
                }
            },
            {
                "id": "website",
                "type": "text",
                "placeholder": "{event.website}",
                "position": {"x": 35, "y": 97},
                "size": {"width": 30, "height": 2.5},
                "style": {
                    "fontFamily": "Inter",
                    "fontSize": 1.2,
                    "color": "#FFFFFF",
                    "fontWeight": "normal",
                    "textAlign": "center",
                    "zIndex": 10
                }
            }
        ]
    }
}


def get_template(template_id: str):
    """Get template specification by ID"""
    return TEMPLATES.get(template_id)


def get_all_templates():
    """Get all available templates"""
    return TEMPLATES
