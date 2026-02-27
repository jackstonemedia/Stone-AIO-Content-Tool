import axios from 'axios';
import { ContentJob } from '../types';

export const runPublisher = async (content: any, brandSettings: any, schedule: any) => {
  if (brandSettings.postingMode === 'manual') {
    return { success: true, status: 'held-for-review' };
  }

  // Late API integration
  const lateApiKey = process.env.LATE_API_KEY;
  if (!lateApiKey) {
    console.warn("LATE_API_KEY not set, skipping actual publish");
    return { success: true, status: 'queued', message: 'Mock published (API key missing)' };
  }

  try {
    const promises = Object.keys(schedule).map(async (platform) => {
      const scheduledTime = schedule[platform];
      const caption = content.captions[platform].caption;
      const hashtags = content.captions[platform].hashtags;
      
      const payload = {
        platform,
        content: caption + '\n\n' + hashtags.join(' '),
        mediaUrl: content.imageUrl,
        scheduledAt: scheduledTime
      };

      const response = await axios.post('https://getlate.dev/api/v1/posts', payload, {
        headers: {
          'Authorization': `Bearer ${lateApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    });

    await Promise.all(promises);
    return { success: true, status: 'published' };
  } catch (error) {
    console.error("Publisher Error:", error);
    return { success: false, error: "Failed to publish posts" };
  }
};
