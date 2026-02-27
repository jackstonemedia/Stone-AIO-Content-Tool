import express, { Router, Request, Response } from 'express';
import { runTrendScout } from './agents/trendScout';
import { runContentWriter } from './agents/contentWriter';
import { runVisualDirector } from './agents/visualDirector';
import { runCaptionHashtag } from './agents/captionHashtag';
import { runScheduler } from './agents/scheduler';
import { runPublisher } from './agents/publisher';
import { runAnalytics } from './agents/analytics';
import { BrandSettings } from './types';
import { db } from './firebase';

const router = Router();

// ── HELPERS ────────────────────────────────────────────────────────────────

// FIX: Read brand settings from Firestore (doc path: users/{userId}/brandSettings)
// Falls back to sensible defaults if not yet configured
const getBrandSettings = async (userId: string): Promise<BrandSettings> => {
  try {
    const doc = await db.doc(`users/${userId}/brandSettings`).get();
    if (doc.exists) {
      return doc.data() as BrandSettings;
    }
  } catch (e) {
    console.warn('Could not load brandSettings from Firestore, using defaults:', e);
  }
  // Defaults — used in demo mode or before settings are saved
  return {
    brandName: "Stone AIO",
    tagline: "Autonomous Content Creation",
    primaryNiche: "Tech",
    primaryKeywords: ["AI", "Automation", "SaaS"],
    secondaryKeywords: ["Productivity", "Future of Work"],
    competitors: [],
    primaryVoice: "Professional",
    voiceDescription: "Authoritative but accessible",
    phrasesToUse: ["Efficiency", "Scale"],
    phrasesToAvoid: ["Hustle", "Grind"],
    useJargon: true,
    allowProfanity: false,
    visualStylePrompt: "Modern, clean, tech-focused, professional photography",
    primaryColor: "#4CC9F0",
    secondaryColor: "#0D1117",
    preferredVisualStyle: "Modern Minimal",
    postingMode: "manual",
    requireReviewBeforeScheduling: true,
    autoApproveAboveScore: false,
    autoApproveThreshold: 80,
    contentGuardrails: "No political content"
  };
};

const DEFAULT_PLATFORMS = ['instagram', 'twitter', 'linkedin'];

// ── INDIVIDUAL AGENT ROUTES ────────────────────────────────────────────────

router.post('/agents/trend-scout', async (req: Request, res: Response) => {
  const { userId } = req.body;
  const brandSettings = await getBrandSettings(userId || 'demo-user');
  const result = await runTrendScout(brandSettings);
  res.json(result);
});

router.post('/agents/content-writer', async (req: Request, res: Response) => {
  const { userId, trend } = req.body;
  const result = await runContentWriter(userId || 'demo-user', trend);
  res.json(result);
});

router.post('/agents/visual-director', async (req: Request, res: Response) => {
  const { userId, content } = req.body;
  const brandSettings = await getBrandSettings(userId || 'demo-user');
  const result = await runVisualDirector(content, brandSettings);
  res.json(result);
});

router.post('/agents/caption-hashtag', async (req: Request, res: Response) => {
  const { userId, content, platforms } = req.body;
  const brandSettings = await getBrandSettings(userId || 'demo-user');
  const result = await runCaptionHashtag(content, brandSettings, platforms || DEFAULT_PLATFORMS);
  res.json(result);
});

router.post('/agents/scheduler', async (req: Request, res: Response) => {
  const { userId, content, platforms } = req.body;
  const brandSettings = await getBrandSettings(userId || 'demo-user');
  const result = await runScheduler(content, brandSettings, platforms || DEFAULT_PLATFORMS);
  res.json(result);
});

router.post('/agents/publisher', async (req: Request, res: Response) => {
  const { userId, content, schedule } = req.body;
  const brandSettings = await getBrandSettings(userId || 'demo-user');
  const result = await runPublisher(content, brandSettings, schedule);
  res.json(result);
});

router.post('/agents/analytics', async (req: Request, res: Response) => {
  const { userId, historicalData } = req.body;
  const brandSettings = await getBrandSettings(userId || 'demo-user');
  const result = await runAnalytics(brandSettings, historicalData || {});
  res.json(result);
});

// ── PIPELINE SSE ROUTE ─────────────────────────────────────────────────────
// Uses GET + query param so the frontend EventSource works
// EventSource only supports GET — this is correct

router.get('/pipeline/run-full', async (req: Request, res: Response) => {
  const userId = String(req.query.userId || 'demo-user');
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const sendEvent = (data: any) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const brandSettings = await getBrandSettings(userId);
    const platforms = DEFAULT_PLATFORMS;

    // ── STEP 1: Trend Scout ──
    sendEvent({ status: 'running', agent: 'trend-scout', step: 1, message: 'Scanning for trending content opportunities...' });
    const trendResult = await runTrendScout(brandSettings);
    if (!trendResult.success || !trendResult.data?.length) {
      throw new Error(trendResult.error || 'Trend Scout returned no trends');
    }
    const trends = trendResult.data;
    const topTrend = trends[0];
    sendEvent({ 
      status: 'completed', agent: 'trend-scout', step: 1,
      summary: `Found ${trends.length} trends — using: "${topTrend.trendName}"`,
      data: { trendCount: trends.length, selectedTrend: topTrend.trendName }
    });

    // ── STEP 2: Content Writer ──
    sendEvent({ status: 'running', agent: 'content-writer', step: 2, message: `Writing ${topTrend.recommendedFormat || 'content'}...` });
    const contentResult = await runContentWriter(userId, topTrend);
    if (!contentResult.success || !contentResult.data) {
      throw new Error(contentResult.error || 'Content Writer failed');
    }
    // contentResult.data = { jobId, contentType, content, platformAngles, rawCopy, slides, imageDescription, videoPrompt, trendData }
    const contentData = contentResult.data;
    sendEvent({ 
      status: 'completed', agent: 'content-writer', step: 2,
      summary: `Generated ${contentData.contentType} content`,
      data: { jobId: contentData.jobId, contentType: contentData.contentType }
    });

    // ── STEP 3: Visual Director ──
    sendEvent({ status: 'running', agent: 'visual-director', step: 3, message: `Creating ${contentData.contentType} visuals...` });
    const visualResult = await runVisualDirector(contentData, brandSettings);
    if (!visualResult.success) {
      throw new Error(visualResult.error || 'Visual Director failed');
    }
    const visualData = visualResult.data;
    sendEvent({ 
      status: 'completed', agent: 'visual-director', step: 3,
      summary: contentData.contentType === 'carousel'
        ? `Generated ${visualData.carouselSlides?.length || 0} carousel slides`
        : 'Generated image variations',
      data: visualData
    });

    // Merge visual data into content for downstream agents
    const fullContent = { ...contentData, ...visualData };

    // ── STEP 4: Caption & Hashtag ──
    sendEvent({ status: 'running', agent: 'caption-hashtag', step: 4, message: 'Writing platform-optimized captions...' });
    const captionResult = await runCaptionHashtag(fullContent, brandSettings, platforms);
    if (!captionResult.success) {
      throw new Error(captionResult.error || 'Caption agent failed');
    }
    sendEvent({ 
      status: 'completed', agent: 'caption-hashtag', step: 4,
      summary: `Captions ready for ${platforms.join(', ')}`
    });

    // ── STEP 5: Scheduler ──
    sendEvent({ status: 'running', agent: 'scheduler', step: 5, message: 'Finding optimal posting windows...' });
    const scheduleResult = await runScheduler(fullContent, brandSettings, platforms);
    if (!scheduleResult.success) {
      throw new Error(scheduleResult.error || 'Scheduler failed');
    }
    sendEvent({ 
      status: 'completed', agent: 'scheduler', step: 5,
      summary: `Scheduled across ${Object.keys(scheduleResult.data || {}).length} platforms`,
      data: scheduleResult.data
    });

    // ── STEP 6: Publisher ──
    sendEvent({ status: 'running', agent: 'publisher', step: 6, message: brandSettings.postingMode === 'auto' ? 'Publishing content...' : 'Queuing for review...' });
    const contentWithCaptions = { ...fullContent, captions: captionResult.data };
    const publishResult = await runPublisher(contentWithCaptions, brandSettings, scheduleResult.data);
    sendEvent({ 
      status: 'completed', agent: 'publisher', step: 6,
      summary: publishResult.data?.status === 'held-for-review' 
        ? 'Held for your review (Manual mode)'
        : 'Queued for publishing',
      data: publishResult.data
    });

    // ── STEP 7: Analytics ──
    sendEvent({ status: 'running', agent: 'analytics', step: 7, message: 'Analyzing pipeline run...' });
    const analyticsResult = await runAnalytics(brandSettings, { pipelineRun: true, contentType: contentData.contentType });
    sendEvent({ 
      status: 'completed', agent: 'analytics', step: 7,
      summary: 'Insights updated',
      data: analyticsResult.data
    });

    // ── DONE ──
    sendEvent({ 
      status: 'finished',
      jobId: contentData.jobId,
      contentType: contentData.contentType,
      trendName: topTrend.trendName,
      platformCount: platforms.length,
      message: 'Pipeline complete!'
    });

  } catch (error: any) {
    console.error("Pipeline Error:", error);
    sendEvent({ status: 'error', message: error.message });
  }

  res.end();
});

// ── HEALTH ─────────────────────────────────────────────────────────────────

router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

export default router;
