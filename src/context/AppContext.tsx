import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, BrandSettings, AgentStatus, Platform, PipelineStatus, AppState, PostingMode, AgentId, Post } from '../types';
import { auth, isFirebaseInitialized } from '../firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { addDays, subDays, setHours, setMinutes } from 'date-fns';

const today = new Date();
const yesterday = subDays(today, 1);
const tomorrow = addDays(today, 1);

const initialPosts: Post[] = [
  {
    id: '1',
    platform: 'instagram',
    caption: "Consistency is the secret weapon nobody talks about. Stone AIO keeps your brand visible 24/7...",
    scheduledTime: setMinutes(setHours(today, 9), 0).toISOString(),
    postMode: 'auto',
    status: 'queued',
    thumbnailGradient: 'from-purple-500 to-pink-500',
    contentType: 'image'
  },
  {
    id: '2',
    platform: 'tiktok',
    caption: "POV: Your brand is posting fire content while you sleep 🔥 #StoneAIO #ContentCreator",
    scheduledTime: setMinutes(setHours(today, 12), 0).toISOString(),
    postMode: 'auto',
    status: 'queued',
    thumbnailGradient: 'from-black to-gray-800',
    contentType: 'video'
  },
  {
    id: '3',
    platform: 'linkedin',
    caption: "The brands winning right now have automated their content engine. Here's the framework:",
    scheduledTime: setMinutes(setHours(yesterday, 17), 0).toISOString(),
    postMode: 'auto',
    status: 'published',
    thumbnailGradient: 'from-blue-600 to-blue-800',
    contentType: 'carousel'
  },
  {
    id: '4',
    platform: 'instagram',
    caption: "Behind the scenes: how we built Stone AIO to run 24/7 without any manual work...",
    scheduledTime: setMinutes(setHours(tomorrow, 9), 0).toISOString(),
    postMode: 'manual',
    status: 'held-for-review',
    thumbnailGradient: 'from-yellow-400 to-orange-500',
    contentType: 'image'
  },
  // Library sample data (some overlap possible, adding distinct ones for library view)
  {
    id: '5',
    platform: 'twitter',
    caption: "AI isn't replacing creators, it's giving them superpowers. 🦸‍♂️✨",
    scheduledTime: subDays(today, 2).toISOString(),
    postMode: 'auto',
    status: 'published',
    thumbnailGradient: 'from-blue-400 to-blue-600',
    contentType: 'image'
  },
  {
    id: '6',
    platform: 'facebook',
    caption: "Join our community of automated brand builders. Link in comments! 👇",
    scheduledTime: subDays(today, 3).toISOString(),
    postMode: 'manual',
    status: 'published',
    thumbnailGradient: 'from-blue-600 to-blue-700',
    contentType: 'image'
  }
];

const defaultAgentStatuses: AgentStatus[] = [
  { 
    id: 'trend-scout', 
    name: 'Trend Scout', 
    description: 'Researches trending topics and formats in your niche',
    isActive: false,
    config: {
      keywords: ['AI', 'Tech', 'Marketing'],
      competitors: [],
      frequency: 'Every 12 hours',
      platforms: ['Instagram', 'TikTok', 'X/Twitter'],
      minTrendScore: 70
    }
  },
  { 
    id: 'content-writer', 
    name: 'Content Writer', 
    description: 'Generates scripts, captions, and written content from trend data',
    isActive: false,
    config: {
      voice: 'Professional',
      types: ['Short Caption', 'Thread'],
      phrases: '',
      forbidden: '',
      cta: 'Link in Bio'
    }
  },
  { 
    id: 'visual-director', 
    name: 'Visual Director', 
    description: 'Creates on-brand images using AI image generation',
    isActive: false,
    config: {
      prompt: 'Minimalist tech aesthetic, dark mode, neon accents',
      ratios: ['1:1 Square', '9:16 Vertical'],
      textOverlay: true,
      watermark: true,
      quality: 'High'
    }
  },
  { 
    id: 'caption-hashtag', 
    name: 'Caption & Hashtag', 
    description: 'Crafts platform-specific captions with optimized hashtags and CTAs',
    isActive: false,
    config: {
      hashtagsCount: 15,
      emojis: true,
      strategy: 'Mix',
      igMaxChar: 2200,
      twitterMaxChar: 280,
      firstComment: false
    }
  },
  { 
    id: 'scheduler', 
    name: 'Scheduler', 
    description: 'Determines optimal posting times and queues content for publishing',
    isActive: false,
    config: {
      timezone: 'UTC',
      postsPerDay: { instagram: 1, tiktok: 1, twitter: 3, linkedin: 1, facebook: 1 },
      blackoutStart: '22:00',
      blackoutEnd: '08:00'
    }
  },
  { 
    id: 'publisher', 
    name: 'Publisher', 
    description: 'Executes posting to all connected platforms via Late API',
    isActive: false,
    config: {
      activePlatforms: ['Instagram', 'TikTok', 'X/Twitter'],
      retry: 'Retry once',
      notifySuccess: true,
      notifyFailure: true,
      defaultMode: 'Auto'
    }
  },
  { 
    id: 'analytics', 
    name: 'Analytics & Optimizer', 
    description: 'Tracks performance and feeds insights back to the pipeline',
    isActive: false,
    config: {
      frequency: 'Every 24h',
      kpis: ['Likes', 'Comments', 'Shares'],
      threshold: 3.0,
      autoAdjust: false,
      emailReports: false
    }
  },
];

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [brandSettings, setBrandSettings] = useState<BrandSettings>({
    postingMode: 'auto',
    brandName: 'Stone AIO',
    tagline: 'Your Brand. Always On.',
  });
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>(defaultAgentStatuses);
  const [connectedPlatforms, setConnectedPlatforms] = useState<Platform[]>([]);
  const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus>('idle');
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseInitialized) {
      console.log("Running in Demo Mode (Firebase not configured)");
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const setPostingMode = (mode: PostingMode) => {
    setBrandSettings(prev => ({ ...prev, postingMode: mode }));
  };

  const toggleAgent = (id: AgentId) => {
    setAgentStatuses(prev => prev.map(agent => 
      agent.id === id ? { ...agent, isActive: !agent.isActive } : agent
    ));
  };

  const updateAgentConfig = (id: AgentId, config: Record<string, any>) => {
    setAgentStatuses(prev => prev.map(agent => 
      agent.id === id ? { ...agent, config: { ...agent.config, ...config } } : agent
    ));
  };

  const setAllAgentsActive = (isActive: boolean) => {
    setAgentStatuses(prev => prev.map(agent => ({ ...agent, isActive })));
  };

  const triggerAgentRun = async (id: AgentId) => {
    // Simulate run
    await new Promise(resolve => setTimeout(resolve, 2000));
    setAgentStatuses(prev => prev.map(agent => 
      agent.id === id ? { ...agent, lastRun: new Date().toISOString() } : agent
    ));
  };

  const addPost = (post: Post) => {
    setPosts(prev => [post, ...prev]);
  };

  const updatePost = (id: string, updates: Partial<Post>) => {
    setPosts(prev => prev.map(post => post.id === id ? { ...post, ...updates } : post));
  };

  const deletePost = (id: string) => {
    setPosts(prev => prev.filter(post => post.id !== id));
  };

  const updateBrandSettings = async (settings: Partial<BrandSettings>) => {
    setBrandSettings(prev => ({ ...prev, ...settings }));
    // In a real app, we would save to Firestore here
    // if (user) {
    //   await setDoc(doc(db, 'users', user.uid, 'brandSettings'), settings, { merge: true });
    // }
  };

  const runPipeline = async () => {
    if (pipelineStatus === 'running') return;
    setPipelineStatus('running');
    
    const userId = user?.uid || 'demo-user';
    const eventSource = new EventSource(`/api/pipeline/run-full?userId=${userId}`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.status === 'running') {
        // Update UI to show agent is running
        setAgentStatuses(prev => prev.map(agent => 
          agent.id === data.agent ? { ...agent, isRunning: true } : agent
        ));
      } else if (data.status === 'completed') {
        // Update UI to show agent completed
        setAgentStatuses(prev => prev.map(agent => 
          agent.id === data.agent ? { ...agent, isRunning: false, lastRun: new Date().toISOString() } : agent
        ));
      } else if (data.status === 'finished' || data.status === 'error') {
        eventSource.close();
        setPipelineStatus('idle');
        // Ensure all agents are not running
        setAgentStatuses(prev => prev.map(agent => ({ ...agent, isRunning: false })));
      }
    };

    eventSource.onerror = (error) => {
      console.error("Pipeline SSE Error:", error);
      eventSource.close();
      setPipelineStatus('idle');
      setAgentStatuses(prev => prev.map(agent => ({ ...agent, isRunning: false })));
    };
  };

  const logout = async () => {
    if (isFirebaseInitialized) {
      await signOut(auth);
    }
    setUser(null);
  };

  const loginAsDemo = () => {
    setUser({
      uid: 'demo-user',
      email: 'demo@stoneaio.com',
      displayName: 'Demo User',
      photoURL: null
    });
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0D1117] flex items-center justify-center text-[#E6EDF3]">Loading Stone AIO...</div>;
  }

  return (
    <AppContext.Provider value={{
      user,
      brandSettings,
      agentStatuses,
      connectedPlatforms,
      pipelineStatus,
      setPostingMode,
      runPipeline,
      logout,
      loginAsDemo,
      toggleAgent,
      updateAgentConfig,
      setAllAgentsActive,
      triggerAgentRun,
      posts,
      addPost,
      updatePost,
      deletePost,
      updateBrandSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
