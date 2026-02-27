export interface BrandSettings {
  brandName: string;
  tagline: string;
  primaryNiche: string;
  primaryKeywords: string[];
  secondaryKeywords: string[];
  competitors: string[];
  primaryVoice: string;
  voiceDescription: string;
  phrasesToUse: string[];
  phrasesToAvoid: string[];
  useJargon: boolean;
  allowProfanity: boolean;
  visualStylePrompt: string;
  primaryColor: string;
  secondaryColor: string;
  preferredVisualStyle: string;
  postingMode: 'auto' | 'manual';
  requireReviewBeforeScheduling: boolean;
  autoApproveAboveScore: boolean;
  autoApproveThreshold: number;
  contentGuardrails: string;
}

export interface ContentJob {
  id: string;
  userId: string;
  createdAt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  trendData?: any;
  contentType?: 'image' | 'carousel' | 'video' | 'reel' | 'thread' | 'story';
  rawContent?: string;
  imageUrls?: string[];
  carouselSlides?: any[];
  videoUrl?: string;
  captions?: Record<string, string>;
  scheduledFor?: string;
  postMode?: 'auto' | 'manual';
  qualityScore?: number;
  publishedPostIds?: string[];
}

export interface AgentResult {
  success: boolean;
  data?: any;
  error?: string;
}
