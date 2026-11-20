import { FilmboxStyle, PresetStyle } from '../types';

export const getStyleDescription = (style: PresetStyle): string => {
  switch (style) {
    case PresetStyle.GHIBLI:
      return 'in the artistic style of a Studio Ghibli anime film screen capture, with vibrant colors and a whimsical feel.';
    case PresetStyle.CARTOON:
      return 'in a modern cartoon style, with bold outlines, simplified shapes, and bright, flat colors.';
    case PresetStyle.WATERCOLOR:
      return 'as a delicate watercolor painting, with soft washes of color, blended edges, and a textured paper effect.';
    case PresetStyle.OIL_PAINTING:
      return 'as a classic oil painting, with visible brushstrokes, rich textures, and dramatic lighting.';
    case PresetStyle.SKETCH:
      return 'as a detailed pencil sketch, with cross-hatching, varied line weights, and a hand-drawn look.';
    case PresetStyle.PIXEL_ART:
      return 'in a retro pixel art style, like a 16-bit video game character or scene.';
    case PresetStyle.VINTAGE_PHOTO:
      return 'as a vintage sepia-toned photograph from the early 20th century, with soft focus and film grain.';
    case PresetStyle.ARTISTIC_PORTRAIT:
      return 'as a dramatic, artistic portrait with high contrast, expressive lighting, and a focus on mood.';
    default:
      return '';
  }
};

export const getFilmboxDescription = (style: FilmboxStyle): string => {
  switch (style) {
    case FilmboxStyle.TEAL_ORANGE:
      return 'with cinematic teal and orange color grading, high contrast, filmic look.';
    case FilmboxStyle.VINTAGE_80S:
      return 'as a vintage 1980s film photograph, with faded colors, film grain, and a nostalgic feel.';
    case FilmboxStyle.NOIR:
      return 'in a black and white noir style, with dramatic high-contrast lighting, deep shadows, and a mysterious mood.';
    case FilmboxStyle.TECHNICOLOR:
      return 'in a vibrant, saturated Technicolor style reminiscent of classic Hollywood films, with rich, bold colors.';
    case FilmboxStyle.FADED_MATTE:
      return 'with a faded matte look, low contrast, crushed blacks, and a modern cinematic, moody aesthetic.';
    case FilmboxStyle.CINEMATIC_NEON:
      return 'in a cinematic neon noir style, with glowing neon lights, dark shadows, and a futuristic, cyberpunk feel.';
    case FilmboxStyle.VAPORWAVE:
      return 'with a vaporwave aesthetic, featuring neon pinks and cyans, retro-futuristic imagery, glitch effects, and a nostalgic, surreal feel.';
    case FilmboxStyle.LOFI_AESTHETIC:
      return 'with a lo-fi aesthetic, featuring soft, warm, slightly desaturated colors, film grain, light leaks, and a cozy, nostalgic, and relaxed mood.';
    case FilmboxStyle.GLITCH_ART:
      return 'with a digital glitch art style, featuring pixel sorting, datamoshing effects, RGB shifts, and a chaotic, distorted, and modern technological feel.';
    case FilmboxStyle.NEGATIVE_TO_COLOR:
      return 'The user has uploaded a color film negative. Invert the colors to create a positive image, and then perform color correction to restore natural, vibrant, and accurate colors. The final output should be a high-quality, full-color photograph.';
    case FilmboxStyle.BW_RESTORATION:
      return 'You are a world-class photo restoration expert. The user has provided an old, damaged black and white photograph. Your task is to meticulously restore and colorize it. Carefully repair any scratches, tears, creases, or faded areas. Intelligently add realistic, historically appropriate colors to the image. Enhance the details and clarity while preserving the original character and composition of the photograph. The final result should be a vibrant, fully restored color picture.';
    case FilmboxStyle.NIKON_NEUTRAL_CINEMA:
        return 'with a cinematic Nikon look, featuring neutral, desaturated colors, soft highlights, and lifted shadows for a gentle, filmic feel.';
    case FilmboxStyle.NIKON_VIVID_BLOCKBUSTER:
        return 'with a vibrant, high-contrast cinematic Nikon look, featuring deep, rich colors, punchy contrast, and crisp details, reminiscent of a blockbuster film.';
    case FilmboxStyle.NIKON_PORTRAIT_DRAMA:
        return 'with a dramatic Nikon portrait look, emphasizing rich, accurate skin tones while creating a moody atmosphere with deep shadows and stylized color grading.';
    case FilmboxStyle.NIKON_LANDSCAPE_EPIC:
        return 'with an epic Nikon landscape look, enhancing the depth and color of natural scenery, with rich blues, lush greens, and dramatic skies for a breathtaking cinematic view.';
    case FilmboxStyle.NIKON_Z_LOG:
        return 'emulating a Nikon Z-Log profile, providing a very flat, low-contrast, low-saturation image. This look preserves maximum dynamic range and is ideal for professional color grading.';
    default:
      return '';
  }
};