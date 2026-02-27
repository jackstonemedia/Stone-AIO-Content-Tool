import { generateJSON } from '../services/ai';
import { BrandSettings } from '../types';

export const runScheduler = async (content: any, brandSettings: BrandSettings, platforms: string[]) => {
  // FIX: use content.contentType (not content.format)
  const contentType = content?.contentType || 'image';
  const now = new Date().toISOString();

  const prompt = `
    You are a social media scheduling expert who knows the optimal posting times for maximum engagement.
    
    Brand Niche: ${brandSettings.primaryNiche}
    Content Type: ${contentType}
    Platforms to schedule: ${platforms.join(', ')}
    Current time (UTC): ${now}
    
    Determine the optimal posting time for each platform. Schedule posts within the next 48 hours.
    
    Optimal windows by platform (use these as guidance):
    - instagram: Weekdays 9am, 12pm, 5:30pm | Weekends 11am (local business hours)
    - tiktok: 7am, 7pm daily | highest engagement evenings
    - twitter: 8am, 12pm, 5pm weekdays
    - linkedin: Tuesday-Thursday 8am or 12pm | avoid weekends
    - facebook: Wednesday-Friday 1pm | mornings on weekdays
    
    ${contentType === 'reel' || contentType === 'video' ? 'Note: Video content performs best in evening slots (6-9pm).' : ''}
    ${contentType === 'carousel' ? 'Note: Carousel posts perform best on weekday mornings and lunchtimes.' : ''}
    
    Return ONLY a valid JSON object where each key is a platform name and value is an ISO 8601 date string:
    { "instagram": "2024-01-15T09:00:00Z", "twitter": "2024-01-15T08:00:00Z" }
    
    Only include keys for requested platforms: ${platforms.join(', ')}
    No markdown, no explanation.
  `;

  const systemPrompt = "You are a social media scheduling expert. Output ONLY valid JSON.";
  
  try {
    const schedule = await generateJSON(prompt, systemPrompt);
    return { success: true, data: schedule };
  } catch (error: any) {
    console.error("Scheduler Error:", error);
    return { success: false, error: "Failed to schedule posts", data: null };
  }
};
