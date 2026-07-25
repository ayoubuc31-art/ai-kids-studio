export type Language = 'en' | 'ar' | 'fr' | 'es';
export type StoryLength = number; // Supports 5, 10, 20 or custom 1 to 30 scenes
export type ArtStyle =
  | '3d_pixar'
  | 'disney_magical'
  | '2d_anime'
  | 'studio_ghibli'
  | 'realistic_cinematic'
  | 'cartoon_network'
  | 'claymation'
  | 'watercolor'
  | 'storybook';
export type PlanType = 'free' | 'pro' | 'premium';
export type PageView = 'home' | 'studio' | 'projects' | 'calendar' | 'trends' | 'settings' | 'pricing' | 'admin' | 'contact' | 'privacy' | 'terms' | 'youtube' | 'export';

export interface ApiSettingsConfig {
  geminiApiKey: string;
  openaiApiKey?: string;
  elevenLabsApiKey?: string;
  stabilityApiKey?: string;
  leonardoApiKey?: string;
  firebaseApiKey: string;
  firebaseAuthDomain: string;
  firebaseProjectId: string;
  firebaseStorageBucket: string;
  firebaseAppId: string;
  youtubeClientId: string;
  youtubeClientSecret: string;
  youtubeRedirectUri: string;
}

export interface TrendItem {
  id: string;
  topic: string;
  category: string;
  country: string;
  language: 'en' | 'ar' | 'fr' | 'es';
  trendScore: number; // e.g. 94
  competition: 'Low' | 'Medium' | 'High';
  viralPotential: 'Explosive' | 'High' | 'Very High' | 'Moderate';
  searchVolume: string; // e.g. "1.2M search/mo"
  suggestedAgeGroup: string; // e.g. "3-6 years"
  recommendedLength: string; // e.g. "45-60 sec"
  bestUploadTime: string; // e.g. "5:00 PM EST"
  difficulty: 'Easy' | 'Medium' | 'Hard';
  bestTitle: string;
  thumbnailIdea: string;
  hookScript: string;
  hashtags: string[];
  keywords: string[];
  description: string;
  characterIdea: string;
}

export interface ScheduledPost {
  id: string;
  storyId: string;
  title: string;
  thumbnailUrl: string;
  publishDate: string; // YYYY-MM-DD
  publishTime: string; // HH:MM
  timezone: string;
  visibility: 'public' | 'unlisted' | 'private';
  isMadeForKids: boolean;
  autoPublish: boolean;
  status: 'scheduled' | 'publishing' | 'published' | 'failed';
  videoUrl?: string;
  videoId?: string;
  errorMessage?: string;
  createdAt: number;
  publishedAt?: number;
}

export interface YouTubeUploadEntry {
  id: string;
  videoId: string;
  videoUrl: string;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl: string;
  visibility: 'public' | 'unlisted' | 'private';
  isMadeForKids: boolean;
  status: 'published' | 'scheduled' | 'draft';
  scheduledAt?: string;
  uploadedAt: number;
  views: number;
  likes: number;
  comments: number;
  storyId?: string;
}

export interface YouTubeChannelInfo {
  id: string;
  title: string;
  customUrl: string;
  avatarUrl: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
  isConnected: boolean;
}

export type AspectRatio = '9:16' | '16:9' | '1:1';

export type CameraAnimation = 'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right' | 'tilt' | 'parallax';
export type TransitionType = 'fade' | 'zoom_blur' | 'slide_left' | 'slide_right' | 'wipe';
export type SubtitleStyle = 'tiktok_yellow' | 'neon_cyan' | 'cinematic_pill' | 'cyberpunk' | 'karaoke_glow';
export type ExportResolution = '720p' | '1080p' | '2k' | '4k';
export type ExportFps = 30 | 60;
export type ExportFormat = 'mp4' | 'webm' | 'gif';
export type ExportPreset = 'shorts_9_16' | 'tiktok_9_16' | 'reels_9_16' | 'youtube_16_9' | 'square_1_1';

export interface SceneTimelineConfig {
  sceneNumber: number;
  durationSeconds: number;
  cameraAnimation: CameraAnimation;
  transition: TransitionType;
  customImageUrl?: string;
  customAudioUrl?: string;
  sfx?: 'none' | 'chime' | 'applause' | 'magic' | 'swoosh' | 'birds' | 'thunder';
  enableLipSync?: boolean;
}

export interface ExportedVideoEntry {
  id: string;
  storyId: string;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  resolution: ExportResolution;
  fps: ExportFps;
  format: ExportFormat;
  aspectRatio: AspectRatio;
  duration: number;
  fileSizeMb?: number;
  createdAt: number;
  preset?: ExportPreset;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: 'hero' | 'sidekick' | 'antagonist' | 'friend' | 'guide';
  ageGroup: string;
  visualDescription: string;
  clothingDetails?: string;
  hairOrFur?: string;
  distinctiveFeatures?: string;
  avatarUrl?: string;
}

export interface Scene {
  sceneNumber: number;
  sceneDescription: string;
  leonardoPrompt: string;
  voiceoverText: string;
  cameraAngle: string;
  animationInstructions: string;
  soundEffects: string;
  bgMusicSuggestion: string;
  onScreenText: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
  imageProgress?: number; // 0 to 100% progress for queue display
  imageError?: string;
  imageSeed?: number;
  aspectRatio?: AspectRatio;
  retryCount?: number;
}

export interface StoryProject {
  id: string;
  topic: string;
  language: Language;
  storyLength: StoryLength;
  artStyle: ArtStyle;
  aspectRatio?: AspectRatio;
  storyTitle: string;
  moralOfStory: string;
  fullStory: string;
  scenes: Scene[];
  youtubeTitle: string;
  youtubeDescription: string;
  hashtags: string[];
  seoTags: string[];
  createdAt: number;
  updatedAt?: number;
  status?: 'story_only' | 'images_generated' | 'video_generated' | 'published';
  mainCharacter?: string;
  characterId?: string;
  characterName?: string;
  characterReference?: string;
  characters?: CharacterProfile[];
  isFavorite?: boolean;
  userId?: string;
  savedToFirebase?: boolean;
  lastSavedAt?: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  plan: PlanType;
  generationsCount: number;
  createdAt: number;
  isAdmin?: boolean;
  stripeCustomerId?: string;
}

export type AuthMode = 'login' | 'signup' | 'forgot' | 'profile';

export interface GenerationRequest {
  topic: string;
  language: Language;
  storyLength: StoryLength;
  artStyle: ArtStyle;
}

export interface PricingPlan {
  id: PlanType;
  name: { en: string; ar: string };
  priceMonthly: number;
  priceAnnual: number;
  description: { en: string; ar: string };
  features: { en: string[]; ar: string[] };
  isPopular?: boolean;
  maxStoriesPerMonth: number;
}
