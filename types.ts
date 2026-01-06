
export enum AppTab {
  VIDEO_CLIPPER = 'video_clipper',
  IMAGE_EDITOR = 'image_editor',
  VOICE_CHAT = 'voice_chat'
}

export interface Subtitle {
  time: number;
  text: string;
}

export interface ViralCharacteristics {
  hookStrength: number; // 1-10
  emotionalImpact: string;
  retentionPotential: string;
  reasoning: string;
}

export interface VideoSegment {
  id: string;
  startTime: number;
  endTime: number;
  title: string;
  originalTranscript: string; // РЕАЛЬНЫЕ СЛОВА ИЗ ВИДЕО
  adaptedScript: string;      // СЦЕНАРИЙ ДЛЯ SHORTS
  shortsTitle: string;
  shortsDescription: string;
  relevanceScore: number;
  subtitles: Subtitle[];
  viralTraits: ViralCharacteristics;
}

export type EditStyle = 'fast' | 'smooth' | 'cinematic';

export interface AnalysisResult {
  url: string;
  timestamp: number;
  segments: VideoSegment[];
  summary: string;
  targetKeywords: string[];
}

export interface User {
  email: string;
  name: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
