export type AIFreeCategory =
  | 'all'
  | 'image'
  | 'chat'
  | 'writing'
  | 'social'
  | 'student'
  | 'ecommerce'
  | 'audio'
  | 'photo_editor';

export interface AIToolMeta {
  id: string;
  name: string;
  category: AIFreeCategory;
  description: string;
  badge?: string;
  iconName: string;
  popular?: boolean;
  models?: string[];
  tags: string[];
}

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:2' | '2:3';

export interface ImageGenState {
  prompt: string;
  negativePrompt: string;
  model: string;
  aspectRatio: AspectRatio;
  stylePreset: string;
  steps: number;
  cfgScale: number;
  seed: number;
  isGenerating: boolean;
  generatedImageUrl: string | null;
  history: Array<{
    id: string;
    prompt: string;
    imageUrl: string;
    model: string;
    aspectRatio: AspectRatio;
    createdAt: string;
  }>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  model: string;
  content: string;
  timestamp: string;
}

export type AIModelType =
  | 'gpt-5.2-omni'
  | 'claude-3.7-sonnet'
  | 'gemini-3.8-flash'
  | 'deepseek-r1'
  | 'kimi-k1.5'
  | 'grok-3';

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Female' | 'Male';
  accent: string;
  description: string;
  sampleText: string;
}
