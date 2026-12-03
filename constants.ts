
import { AvailableVideoModels, ImageAspectRatio, VideoAspectRatio, VideoResolution } from './types';

export const API_KEY_ENV_VAR = 'API_KEY';

export const GEMINI_FLASH_MODEL = 'gemini-4-hydrogen';
export const GEMINI_PRO_MODEL = 'gemini-4-hydrogen';
export const GEMINI_FLASH_LITE_MODEL = 'gemini-3.1-flash-lite';
export const GEMINI_LIVE_AUDIO_MODEL = 'gemini-3.8-live';
export const IMAGEN_GENERATION_MODEL = 'imagen-3.0-generate-002';
export const GEMINI_FLASH_IMAGE_MODEL = 'gemini-3.1-flash-lite-image';
export const GEMINI_PRO_IMAGE_MODEL = 'gemini-3-pro-image';
export const GEMINI_TTS_MODEL = 'gemini-3.8-flash-lite-tts';


export const INPUT_AUDIO_SAMPLE_RATE = 16000;
export const OUTPUT_AUDIO_SAMPLE_RATE = 24000;
export const AUDIO_CHUNK_SIZE = 4096; // ScriptProcessorNode buffer size
export const AUDIO_CHANNELS = 1; // Mono audio
export const MIME_TYPE_PCM = `audio/pcm;rate=${INPUT_AUDIO_SAMPLE_RATE}`;
export const JPEG_QUALITY = 0.7; // Quality for image encoding
export const FRAME_RATE = 10; // Frames per second for video stream simulation (if implemented)

export const VEO_POLLING_INTERVAL_MS = 10000; // 10 seconds for video generation polling
export const DEFAULT_IMAGE_ASPECT_RATIO: ImageAspectRatio = ImageAspectRatio.ONE_TO_ONE;
export const DEFAULT_VIDEO_ASPECT_RATIO: VideoAspectRatio = VideoAspectRatio.SIXTEEN_TO_NINE;
export const DEFAULT_VIDEO_RESOLUTION: VideoResolution = VideoResolution.R720P;
export const DEFAULT_VIDEO_MODEL = 'veo-3.1-fast-generate-preview';

export const VEO_BILLING_DOC_URL = 'ai.google.dev/gemini-api/docs/billing';

export const PROJECT_OWNERSHIP_CODE = 'SGSR14061977820DLVR';
export const PROJECT_OWNER_EMAIL = 'dtglbw@gmail.com';
