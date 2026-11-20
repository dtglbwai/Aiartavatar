import { DesignerAsset, DesignerTheme } from './types';

export const PRESET_MOTIONS: MotionPrompt[] = [
  {
    id: 'm1',
    prompt: 'Cinematic drone shot over mountains, snow-capped peaks, morning light',
    aspectRatio: '16:9',
    resolution: '1080p',
    status: 'completed'
  },
  {
    id: 'm2',
    prompt: 'Close-up of a cup of coffee with steam rising, soft bokeh background',
    aspectRatio: '9:16',
    resolution: '720p',
    status: 'completed'
  },
  {
    id: 'm3',
    prompt: 'Neon cyberpunk city street at night, rain falling, vibrant lights',
    aspectRatio: '16:9',
    resolution: '1080p',
    status: 'completed'
  }
];

export const PRESET_AVATARS: Avatar[] = [
  {
    id: 'av1',
    name: 'Professional Business Woman',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    description: 'Confident, professional, and friendly.'
  },
  {
    id: 'av2',
    name: 'Casual Content Creator',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    description: 'Casual, energetic, and engaging.'
  }
];

export const PRESET_THEMES: DesignerTheme[] = [
  {
    id: 't1',
    name: 'Midnight Cyber',
    colors: ['#0f172a', '#3b82f6', '#10b981'],
    fontFamily: 'Inter',
    vibe: 'Futuristic, high-contrast, neon accents',
    previewImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 't2',
    name: 'Organic Earth',
    colors: ['#fef3c7', '#d97706', '#065f46'],
    fontFamily: 'Playfair Display',
    vibe: 'Warm, natural, elegant, editorial',
    previewImage: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 't3',
    name: 'Minimalist Swiss',
    colors: ['#ffffff', '#000000', '#ef4444'],
    fontFamily: 'Roboto',
    vibe: 'Clean, bold, functional, asymmetric',
    previewImage: 'https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&q=80&w=400'
  }
];

export const PRESET_ASSETS: DesignerAsset[] = [
  {
    id: 'a1',
    name: 'Business Networking Card',
    type: 'card_design',
    thumbnailUrl: 'https://images.unsplash.com/photo-1589118949245-7d38baf380d6?auto=format&fit=crop&q=80&w=400',
    prompt: 'A professional minimalist business card design for a tech company, clean typography, geometric shapes, business blue and white colors',
    tags: ['business', 'card', 'minimalist']
  },
  {
    id: 'a2',
    name: 'Abstract Vector Bird',
    type: 'vector',
    thumbnailUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=400',
    prompt: 'A sleek abstract vector illustration of a bird taking flight, vibrant gradients, geometric polygons, white background',
    tags: ['nature', 'vector', 'abstract']
  },
  {
    id: 'a3',
    name: 'Retro Summer Poster',
    type: 'card_design',
    thumbnailUrl: 'https://images.unsplash.com/photo-1501426026826-31c667bdf23d?auto=format&fit=crop&q=80&w=400',
    prompt: 'A vintage retro summer beach poster, 1970s style, warm oranges and yellows, stylized palm trees',
    tags: ['retro', 'summer', 'poster']
  },
  {
    id: 'a4',
    name: 'Tech Icon Set',
    type: 'icon',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=400',
    prompt: 'A consistent set of 9 minimalist tech icons, line art style, stroke weight 2px, slate gray color, on white background',
    tags: ['tech', 'icons', 'developer']
  },
  {
    id: 'a5',
    name: 'Japanese Origami Crane',
    type: 'craft_art',
    thumbnailUrl: 'https://images.unsplash.com/photo-1574621100236-d25b64cf5615?auto=format&fit=crop&q=80&w=400',
    prompt: 'A delicate Japanese origami crane made of textured washi paper, soft studio lighting, macro photography, intricate folds',
    tags: ['craft', 'japanese', 'origami', 'paper']
  },
  {
    id: 'a6',
    name: '3D Quilled Paper Floral',
    type: 'craft_art',
    thumbnailUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=400',
    prompt: 'Intricate 3D paper quilling floral artwork, multicolored strips of paper, professional crafting, high detail macro',
    tags: ['craft', 'paper', 'quilling', 'flower']
  },
  {
    id: 'a7',
    name: 'Kirigami Architectural Pop-up',
    type: 'craft_art',
    thumbnailUrl: 'https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?auto=format&fit=crop&q=80&w=400',
    prompt: 'A complex Kirigami paper architectural model, pop-up castle design, precision cutouts, minimalist white paper art',
    tags: ['craft', 'architecture', 'kirigami', 'paper']
  }
];
