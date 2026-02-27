import { generateJSON } from '../services/ai';
import { BrandSettings } from '../types';

export const runTrendScout = async (brandSettings: BrandSettings) => {
  const prompt = `
    You are an expert social media trend analyst and content strategist.
    
    Brand: ${brandSettings.brandName}
    Niche: ${brandSettings.primaryNiche}
    Keywords: ${brandSettings.primaryKeywords.join(', ')}
    Competitors: ${brandSettings.competitors.join(', ')}
    Brand Voice: ${brandSettings.primaryVoice}
    
    Identify 5 current trending content opportunities for this brand.
    
    Return ONLY a valid JSON array. Each item MUST use these exact field names:
    [
      {
        "trendName": "Short 3-6 word trend title",
        "trendCategory": "educational",
        "relevanceScore": 85,
        "viralPotential": 80,
        "recommendedFormat": "carousel",
        "recommendedPlatforms": ["instagram", "linkedin"],
        "hook": "One punchy sentence that stops scrolling — the opening line for the post",
        "contentAngle": "2-3 sentences describing the specific angle and story to take for this trend",
        "whyItWorks": "1-2 sentences explaining why this will perform well for this brand",
        "hashtags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10"],
        "suggestedCTA": "The call-to-action for this specific post",
        "contentPillars": ["education", "authority"],
        "urgency": "evergreen"
      }
    ]
    
    Valid values:
    - trendCategory: "educational" | "entertaining" | "inspirational" | "controversial" | "behind-the-scenes" | "product-showcase" | "trend-jacking"
    - recommendedFormat: "reel" | "carousel" | "single-image" | "thread" | "story" | "video"
    - urgency: "evergreen" | "timely-7days" | "timely-24hrs"
    - hashtags: array of strings WITHOUT the # symbol
    
    Return ONLY the JSON array. No markdown, no explanation, no code fences.
  `;

  const systemPrompt = "You are a social media trend expert. Output ONLY valid JSON array with no markdown or explanation.";
  
  try {
    const trends = await generateJSON(prompt, systemPrompt);
    // Handle both array responses and wrapped responses
    const trendArray = Array.isArray(trends) ? trends : trends.trends || [];
    return { success: true, data: trendArray };
  } catch (error) {
    console.error("Trend Scout Error:", error);
    return { success: false, error: "Failed to scout trends", data: [] };
  }
};
