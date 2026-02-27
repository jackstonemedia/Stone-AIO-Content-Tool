import { generateJSON } from '../services/ai';
import { BrandSettings, ContentJob } from '../types';

export const runCaptionHashtag = async (content: any, brandSettings: BrandSettings, platforms: string[]) => {
  // FIX: use content.rawCopy (not content.rawContent) and content.contentType (not content.format)
  // content.rawCopy is flattened by contentWriter, or fallback to nested path
  const rawCopy = content?.rawCopy 
    || content?.content?.rawCopy 
    || content?.rawContent?.rawCopy 
    || `Content about ${content?.trendData?.trendName || 'this topic'}`;
  
  const contentType = content?.contentType || 'image';

  const prompt = `
    You are a social media optimization expert and copywriter.
    
    Brand Name: ${brandSettings.brandName}
    Brand Voice: ${brandSettings.primaryVoice} — ${brandSettings.voiceDescription || ''}
    Content Type: ${contentType}
    Content Summary: ${rawCopy.substring(0, 600)}
    Platforms to write for: ${platforms.join(', ')}
    
    Rules per platform:
    - instagram: engaging opener, line breaks, storytelling, CTA before hashtags, 15-20 hashtags
    - tiktok: hook in first 3 words, conversational, short and punchy, max 5 hashtags
    - twitter: STRICT 280 char max for caption (hashtags excluded), punchy single thought, 1-2 hashtags
    - linkedin: professional insight-driven, ends with a question, 3-5 hashtags
    - facebook: conversational, one clear CTA, 2-3 hashtags
    
    ${contentType === 'carousel' ? 'Note: Include "swipe to see more →" or similar in captions where natural.' : ''}
    ${contentType === 'reel' || contentType === 'video' ? 'Note: Captions should reference the video and tease the content.' : ''}
    
    Phrases to use: ${(brandSettings.phrasesToUse || []).join(', ')}
    Phrases to avoid: ${(brandSettings.phrasesToAvoid || []).join(', ')}
    
    Return ONLY a valid JSON object where each key is a platform name from [${platforms.join(', ')}]:
    {
      "instagram": { "caption": "string", "hashtags": ["string"], "characterCount": 0 },
      "tiktok": { "caption": "string", "hashtags": ["string"], "characterCount": 0 },
      "twitter": { "caption": "string", "hashtags": ["string"], "characterCount": 0 },
      "linkedin": { "caption": "string", "hashtags": ["string"], "characterCount": 0 },
      "facebook": { "caption": "string", "hashtags": ["string"], "characterCount": 0 }
    }
    Only include keys for the requested platforms: ${platforms.join(', ')}.
    No markdown, no explanation, no code fences.
  `;

  const systemPrompt = "You are a social media caption expert. Output ONLY valid JSON.";
  
  try {
    const captions = await generateJSON(prompt, systemPrompt);
    return { success: true, data: captions };
  } catch (error: any) {
    console.error("Caption & Hashtag Error:", error);
    return { success: false, error: "Failed to generate captions", data: null };
  }
};
