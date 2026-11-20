import { ColorGradePreset, VfxPreset } from '../types';

export function getColorGradePrompt(preset: ColorGradePreset): string {
    switch (preset) {
        case ColorGradePreset.VINTAGE_FILM:
            return "Recolor this video with a vintage 16mm film look, featuring warm amber and teal tones, faded colors, subtle film grain, and soft highlights.";
        case ColorGradePreset.CYBERPUNK_NEON:
            return "Recolor this video with a cyberpunk neon aesthetic. Emphasize vibrant pinks, electric blues, and deep purples. Add a subtle glow to light sources and increase contrast.";
        case ColorGradePreset.GOLDEN_HOUR_GLOW:
            return "Recolor this video to have a warm, golden hour glow. Enhance the yellows and oranges, soften the shadows, and add a dreamy, slightly hazy quality.";
        case ColorGradePreset.NOIR_BW:
            return "Convert this video to a high-contrast black and white noir style. Crush the blacks, blow out the highlights, and create a dramatic, mysterious mood.";
        case ColorGradePreset.DREAMY_PASTEL:
            return "Recolor this video with a dreamy, pastel color palette. Use soft, desaturated pinks, lavenders, and mint greens. Lower the contrast for a gentle, ethereal feel.";
        case ColorGradePreset.VIBRANT_TRAVEL:
            return "Enhance the colors in this video for a vibrant travel vlog style. Boost saturation, make the skies a deeper blue, the foliage a lush green, and increase overall brightness.";
        default:
            return "";
    }
}

export function getVfxPrompt(preset: VfxPreset): string {
    switch (preset) {
        case VfxPreset.FALLING_SNOW:
            return "Add a layer of realistic, gently falling snow over this video. The snowflakes should have varied sizes and speeds.";
        case VfxPreset.VHS_GLITCH:
            return "Apply a realistic VHS glitch effect to this video, including scan lines, chromatic aberration, and occasional tracking errors at the bottom of the frame.";
        case VfxPreset.GHOSTLY_TRAIL:
            return "Add a subtle ghostly trail or echo effect to the moving subjects in this video. The effect should be ethereal and slightly transparent.";
        case VfxPreset.SPARKLE_MAGIC:
            return "Add magical, shimmering sparkles and glitter particles that float gently through the air in this video.";
        case VfxPreset.FIRE_EMBER:
            return "Add glowing fire embers and sparks rising up from the bottom of the frame, as if from a nearby campfire.";
        case VfxPreset.RAINY_WINDOW:
            return "Apply an effect that makes it look like the scene is being viewed through a window on a rainy day, with water droplets and streaks on the glass.";
        default:
            return "";
    }
}
