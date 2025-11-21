
export type Tab = 'create-channel' | 'suggest-content' | 'analyze-video' | 'create-script';

export type LanguageOption = 'vietnamese' | 'english';
export type ChannelType = 'vietnamese' | 'foreign';
export type VideoLength = 'short' | 'long';
export type ThumbnailStyle = 'Modern Realistic' | 'Prehistoric Realistic' | 'Cinematic Realistic' | 'Minimalist' | 'Cartoon' | 'Vibrant' | 'Dramatic' | 'Gods' | '2D Painting';
export type ThumbnailAspectRatio = '16:9' | '9:16' | '1:1';
export type VideoDuration = 'Under 1 minute' | '1-3 minutes' | '3-5 minutes' | '5-10 minutes';


export interface ChannelDetails {
  id: string;
  name: string;
  topic: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  avatarUrl: string;
  bannerUrl: string;
}

export interface VideoIdea {
  idea: string;
  translation?: string;
}

export interface VideoMetaData {
  title: string;
  titleTranslation?: string; // Separate translation field
  description: string;
  descriptionTranslation?: string; // Separate translation field
  hashtags: string[];
  keywords: string[];
}

export interface DialogueInfo {
    character: string;
    line: string;
    tone: string;
    language: string;
    characterPrompt: string;
}

export interface ScriptAnalysisScene {
  sceneNumber: number;
  summary: string;
  context: string;
  cameraAngle: string;
  dialogues: DialogueInfo[];
}

export interface CharacterProfile {
  name: string;
  description: string;
  imagePrompt: string;
}

export interface VeoPrompt {
  id: string;
  text: string;
}

export interface VideoAnalysisResult {
  contentSummary: string | null;
  title: string | null;
  description: string | null;
  hashtags: string[];
  tags: string[];
  uploadDate: string | null;
  viewCount: string | null;
}

export interface ChannelAnalysisResponse {
    analysis: {
        overview: {
            name: string;
            creationDate: string;
            subscribers: string;
            totalViews: string;
            location: string;
        };
        details: {
            longVideoCount: number;
            shortVideoCount: number;
            longVideoContent: string;
            shortVideoContent: string;
            latestUploadDate: string;
        };
        seo: {
            description: string;
            keywords: string[];
            hashtags: string[];
        }
    };
    sources: { uri: string; title: string }[];
}
