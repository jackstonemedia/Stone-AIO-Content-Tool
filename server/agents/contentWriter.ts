import { v4 as uuidv4 } from 'uuid';
import { db } from '../firebase';
import { generateJSON } from '../services/ai';
import { BrandSettings } from '../types';

export const runContentWriter = async (userId: string, trendItem: any) => {
  try {
    console.log(`Starting Content Writer for user ${userId} on trend: ${trendItem?.trendName}`);

    // STEP 1: Load brand config
    // FIX: brandSettings is a separate document at users/{userId}/brandSettings
    // NOT a field on the user document
    const brandSettingsDoc = await db.doc(`users/${userId}/brandSettings`).get();
    
    const brandSettings: BrandSettings = brandSettingsDoc.exists 
      ? (brandSettingsDoc.data() as BrandSettings)
      : {
          brandName: "Stone AIO",
          tagline: "Autonomous Content Creation",
          primaryNiche: "Tech",
          primaryKeywords: ["AI", "Automation", "SaaS"],
          secondaryKeywords: ["Productivity"],
          competitors: [],
          primaryVoice: "Professional",
          voiceDescription: "Authoritative but accessible",
          phrasesToUse: ["Efficiency", "Scale"],
          phrasesToAvoid: ["Hustle", "Grind"],
          allowProfanity: false,
          useJargon: true,
          visualStylePrompt: "Modern, clean, tech-focused",
          primaryColor: "#4CC9F0",
          secondaryColor: "#0D1117",
          preferredVisualStyle: "Modern Minimal",
          postingMode: "manual",
          requireReviewBeforeScheduling: true,
          autoApproveAboveScore: false,
          autoApproveThreshold: 80,
          contentGuardrails: "No political content"
        };

    // Fetch agent config - support both string and numeric doc IDs
    const agentConfigDoc = await db
      .collection('agents').doc(userId)
      .collection('agentConfig').doc('content-writer')
      .get();
    
    const agentConfig = agentConfigDoc.data() || {
      voice: brandSettings.primaryVoice,
      types: ['carousel', 'reel', 'thread'],
      cta: 'Link in Bio',
      forbidden: '',
      phrases: ''
    };

    // STEP 2: Generate content based on recommendedFormat
    // Normalise format - handle undefined trendItem gracefully
    const format = (trendItem?.recommendedFormat || 'single-image').toLowerCase().replace('-', '').replace(' ', '');
    let parsedContent: any = {};

    const baseInfo = `
      Brand: ${brandSettings.brandName} | Voice: ${brandSettings.primaryVoice} | ${brandSettings.voiceDescription || ''}
      Topic: ${trendItem?.trendName || 'General content'} | Angle: ${trendItem?.contentAngle || ''}
      Hook: ${trendItem?.hook || ''} | CTA: ${trendItem?.suggestedCTA || agentConfig.cta || 'Link in Bio'}
      Phrases to use: ${(brandSettings.phrasesToUse || []).join(', ')}
      Phrases to avoid: ${(brandSettings.phrasesToAvoid || []).join(', ')}
      Guardrails: ${brandSettings.contentGuardrails || ''}
    `;

    if (format === 'carousel') {
      const prompt = `
        You are a professional content strategist and copywriter. Create a complete carousel post.
        ${baseInfo}

        Create a carousel with 5-7 slides. Return ONLY this valid JSON:
        {
          "contentType": "carousel",
          "slides": [
            { "slideNumber": 1, "type": "cover", "headline": "max 8 word punchy headline", "bodyText": "max 30 words", "visualDescription": "detailed image description for AI generator" },
            { "slideNumber": 2, "type": "content", "headline": "string", "bodyText": "string", "visualDescription": "string" },
            { "slideNumber": 3, "type": "content", "headline": "string", "bodyText": "string", "visualDescription": "string" },
            { "slideNumber": 4, "type": "content", "headline": "string", "bodyText": "string", "visualDescription": "string" },
            { "slideNumber": 5, "type": "cta", "headline": "string", "bodyText": "string", "visualDescription": "string", "ctaText": "string" }
          ],
          "rawCopy": "All slide text combined as one paragraph for reference",
          "hooks": ["alternative headline 1", "alternative headline 2", "alternative headline 3"],
          "imageDescription": "Overall visual style for this carousel series",
          "suggestedCaption": "Instagram caption 100-150 words"
        }
      `;
      parsedContent = await generateJSON(prompt, "You are a creative content AI. Output ONLY valid JSON with no markdown or explanation.");

    } else if (format === 'reel' || format === 'video') {
      const prompt = `
        You are a viral short-form video scriptwriter.
        ${baseInfo}

        Write a 30-60 second video script. Return ONLY this valid JSON:
        {
          "contentType": "reel",
          "script": {
            "hook": "First line spoken on screen (first 3 seconds)",
            "openingVisual": "Describe what appears on screen in seconds 0-3",
            "body": [
              { "timestamp": "0:03-0:15", "narration": "string", "visual": "string", "textOverlay": "string" },
              { "timestamp": "0:15-0:35", "narration": "string", "visual": "string", "textOverlay": "string" },
              { "timestamp": "0:35-0:55", "narration": "string", "visual": "string", "textOverlay": "string" }
            ],
            "closingCTA": "Last spoken line and on-screen CTA",
            "brollSuggestions": ["visual idea 1", "visual idea 2", "visual idea 3", "visual idea 4", "visual idea 5"]
          },
          "videoPrompt": "Detailed prompt for RunwayML AI video: describe visual style, motion, lighting, subject, mood in 2-3 sentences",
          "imageDescription": "Thumbnail image description for TikTok/YouTube",
          "rawCopy": "Full narration script as plain text",
          "hooks": ["alternative hook 1", "alternative hook 2", "alternative hook 3"]
        }
      `;
      parsedContent = await generateJSON(prompt, "You are a creative content AI. Output ONLY valid JSON with no markdown or explanation.");

    } else if (format === 'thread') {
      const prompt = `
        You are a Twitter/X thread expert. Create a viral thread.
        ${baseInfo}

        Return ONLY this valid JSON:
        {
          "contentType": "thread",
          "threadTitle": "Thread topic title",
          "tweets": [
            { "tweetNumber": 1, "text": "Hook tweet max 280 chars", "purpose": "hook" },
            { "tweetNumber": 2, "text": "Value tweet max 280 chars", "purpose": "value" },
            { "tweetNumber": 3, "text": "Value tweet max 280 chars", "purpose": "value" },
            { "tweetNumber": 4, "text": "Value tweet max 280 chars", "purpose": "value" },
            { "tweetNumber": 5, "text": "CTA tweet max 280 chars", "purpose": "cta" }
          ],
          "rawCopy": "Full thread text combined",
          "imageDescription": "Optional single image to attach to first tweet",
          "hooks": ["alternative first tweet 1", "alternative first tweet 2", "alternative first tweet 3"]
        }
      `;
      parsedContent = await generateJSON(prompt, "You are a creative content AI. Output ONLY valid JSON with no markdown or explanation.");

    } else {
      // single-image, story, or any other format
      const prompt = `
        You are a social media expert. Create a single image post.
        ${baseInfo}
        Format: ${format}

        Return ONLY this valid JSON:
        {
          "contentType": "${(format === 'singleimage' || format === 'story') ? format : 'image'}",
          "rawCopy": "150-300 word caption or post text",
          "hooks": ["punchy opener 1", "punchy opener 2", "punchy opener 3"],
          "imageDescription": "Detailed visual description for AI image generator — lighting, subject, style, mood",
          "suggestedCaption": "Final polished caption for the post"
        }
      `;
      parsedContent = await generateJSON(prompt, "You are a creative content AI. Output ONLY valid JSON with no markdown or explanation.");
    }

    // Ensure contentType is always set
    if (!parsedContent.contentType) {
      parsedContent.contentType = format === 'carousel' ? 'carousel'
        : (format === 'reel' || format === 'video') ? 'reel'
        : format === 'thread' ? 'thread'
        : 'image';
    }

    // STEP 3: Platform-specific angles
    const anglePrompt = `
      Given this content: "${parsedContent.rawCopy?.substring(0, 400) || 'Content about ' + (trendItem?.trendName || 'this topic')}"
      Write a one-sentence platform angle for each of these: Instagram, TikTok, Twitter, LinkedIn, Facebook.
      Return ONLY valid JSON: { "instagram": "string", "tiktok": "string", "twitter": "string", "linkedin": "string", "facebook": "string" }
    `;
    const platformAngles = await generateJSON(anglePrompt, "Output ONLY valid JSON with no markdown.").catch(() => ({
      instagram: '', tiktok: '', twitter: '', linkedin: '', facebook: ''
    }));

    // STEP 4: Save to Firestore
    const jobId = uuidv4();
    await db.collection('contentJobs').doc(userId).collection('jobs').doc(jobId).set({
      id: jobId,
      createdAt: Date.now(),
      status: 'content-ready',
      trendData: trendItem,
      contentType: parsedContent.contentType,
      rawContent: parsedContent,
      platformAngles,
      postMode: brandSettings.postingMode || 'manual'
    });

    await db.collection('agents').doc(userId)
      .collection('agentConfig').doc('content-writer')
      .set({ lastRunAt: new Date().toISOString(), lastRunStatus: 'success' }, { merge: true });

    console.log(`Content Writer generated ${parsedContent.contentType} for trend: ${trendItem?.trendName}`);

    // STEP 5: Return — use the { success, data } shape that the pipeline expects
    return {
      success: true,
      data: {
        jobId,
        contentType: parsedContent.contentType,
        content: parsedContent,
        platformAngles,
        // Flatten key fields so downstream agents can access them directly
        rawCopy: parsedContent.rawCopy,
        slides: parsedContent.slides,
        imageDescription: parsedContent.imageDescription,
        videoPrompt: parsedContent.videoPrompt,
        trendData: trendItem
      }
    };

  } catch (error: any) {
    console.error("Content Writer Error:", error);
    try {
      await db.collection('agents').doc(userId)
        .collection('agentConfig').doc('content-writer')
        .set({ lastRunAt: new Date().toISOString(), lastRunStatus: 'failed', lastError: error.message }, { merge: true });
    } catch (e) { /* ignore log failure */ }
    return { success: false, error: error.message, data: null };
  }
};
