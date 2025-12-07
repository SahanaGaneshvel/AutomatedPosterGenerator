export interface TemplateColors {
    background: string;
    text: string;
    accent: string;
    accent2?: string;
    gradient?: string;
}

export interface TemplateFonts {
    header: string;
    body: string;
}

export interface TemplateBlock {
    type: 'header' | 'subheader' | 'body' | 'photo' | 'cta' | 'badge' | 'footer';
    id: string;
    position: string;
    alignment?: string;
    spacing?: string;
}

export interface Template {
    id: string;
    name: string;
    category: string;
    colors: TemplateColors;
    fonts: TemplateFonts;
    grid: string;
    aspectRatio: string;
    blocks: TemplateBlock[];
    description: string;
    renderLogic?: string;
    previewImage?: string;
}

export interface TemplatesData {
    templates: Template[];
    categories: string[];
}
