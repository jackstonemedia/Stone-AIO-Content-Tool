export type User = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

export type PostingMode = 'auto' | 'manual';

export type BrandSettings = {
  postingMode: PostingMode;
  brandName: string;
  tagline: string;
  logoUrl?: string;
  brandDescription?: string;
  websiteUrl?: string;
  primaryKeywords?: string[];
  secondaryKeywords?: string[];
  competitors?: string[];
  primaryNiche?: string;
  uniqueSellingPoints?: string;
  primaryVoice?: string;
  voiceDescription?: string;
  phrasesToUse?: string[];
  phrasesToAvoid?: string[];
  useJargon?: boolean;
  allowProfanity?: boolean;
  visualStylePrompt?: string;
  primaryColor?: string;
  secondaryColor?: string;
  preferredVisualStyle?: string;
  requireReviewBeforeScheduling?: boolean;
  autoApproveAboveScore?: boolean;
  autoApproveThreshold?: number;
  contentGuardrails?: string;
};

export type AgentId = 'trend-scout' | 'content-writer' | 'visual-director' | 'caption-hashtag' | 'scheduler' | 'publisher' | 'analytics';

export type AgentStatus = {
  id: AgentId;
  name: string;
  description: string;
  isActive: boolean;
  isRunning?: boolean;
  lastRun?: string; // ISO timestamp
  config: Record<string, any>;
};

export type Platform = {
  id: string;
  name: string;
  connected: boolean;
  icon?: string;
};

export type PipelineStatus = 'idle' | 'running' | 'error';

export type PostStatus = 'draft' | 'queued' | 'ready-to-publish' | 'publishing' | 'published' | 'failed' | 'held-for-review';

export type Post = {
  id: string;
  platform: string; // 'instagram' | 'tiktok' | 'twitter' | 'linkedin' | 'facebook' | 'youtube'
  caption: string;
  imageUrl?: string;
  scheduledTime: string; // ISO string
  postMode: PostingMode; // 'auto' | 'manual'
  status: PostStatus;
  thumbnailGradient: string;
  hashtags?: string[];
  contentType?: 'image' | 'video' | 'carousel';
};

export type AppState = {
  user: User | null;
  brandSettings: BrandSettings;
  agentStatuses: AgentStatus[];
  connectedPlatforms: Platform[];
  pipelineStatus: PipelineStatus;
  posts: Post[];
  setPostingMode: (mode: PostingMode) => void;
  runPipeline: () => Promise<void>;
  logout: () => Promise<void>;
  loginAsDemo: () => void;
  toggleAgent: (id: AgentId) => void;
  updateAgentConfig: (id: AgentId, config: Record<string, any>) => void;
  setAllAgentsActive: (isActive: boolean) => void;
  triggerAgentRun: (id: AgentId) => Promise<void>;
  addPost: (post: Post) => void;
  updatePost: (id: string, updates: Partial<Post>) => void;
  deletePost: (id: string) => void;
  updateBrandSettings: (settings: Partial<BrandSettings>) => Promise<void>;
};
