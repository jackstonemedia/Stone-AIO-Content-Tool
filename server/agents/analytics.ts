import { generateJSON } from '../services/ai';
import { BrandSettings, ContentJob } from '../types';

export const runAnalytics = async (brandSettings: BrandSettings, historicalData: any) => {
  const prompt = `
    You are a social media analytics expert.
    
    Brand Niche: ${brandSettings.primaryNiche}
    Historical Data: ${JSON.stringify(historicalData)}
    
    Analyze the performance of the brand's content.
    Identify trends, successful strategies, and areas for improvement.
    
    Respond with a JSON object containing:
    - keyMetrics: { engagementRate, reach, followerGrowth }
    - topPerformingContent: [ { title, platform, engagement } ]
    - recommendations: [ { action, reason } ]
  `;

  const systemPrompt = "You are a social media analytics expert. Output only valid JSON.";
  
  try {
    const analytics = await generateJSON(prompt, systemPrompt);
    return { success: true, data: analytics };
  } catch (error) {
    console.error("Analytics Error:", error);
    return { success: false, error: "Failed to generate analytics" };
  }
};
