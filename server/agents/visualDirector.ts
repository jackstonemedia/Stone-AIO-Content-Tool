import { ContentJob } from '../types';

let createCanvas: any;
let loadImage: any;

try {
  const canvasModule = require('canvas');
  createCanvas = canvasModule.createCanvas;
  loadImage = canvasModule.loadImage;
} catch (e) {
  console.warn("Canvas module not available. Carousel slides will use placeholder images.");
}

// Helper: wrap long text across multiple lines in canvas
function wrapText(ctx: any, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  if (!text) return;
  const words = text.split(' ');
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, y);
}

export const runVisualDirector = async (content: any, brandSettings: any) => {
  // FIX: content is now { jobId, contentType, rawCopy, slides, imageDescription, videoPrompt, ... }
  // All fields are directly on the content object (flattened by contentWriter)
  
  const contentType = content?.contentType || 'image';
  const width = 1080;
  const height = 1080;

  try {
    // ── CAROUSEL ──────────────────────────────────────────────────
    if (contentType === 'carousel' && content?.slides && content.slides.length > 0) {
      const slides = content.slides;
      const primaryColor = brandSettings?.primaryColor || '#4CC9F0';
      const brandName = brandSettings?.brandName || 'Brand';

      const carouselSlides = await Promise.all(
        slides.map(async (slide: any, index: number) => {
          // Build a visual prompt for this slide using the slide's visualDescription
          const slidePrompt = slide.visualDescription
            ? `${slide.visualDescription}, ${brandSettings?.visualStylePrompt || 'professional'}, social media, no text overlay, high quality`
            : `${brandSettings?.visualStylePrompt || 'professional'} social media background slide ${index + 1}`;
          
          const seed = Math.floor(Math.random() * 99999);
          const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(slidePrompt)}?width=${width}&height=${height}&nologo=true&seed=${seed}`;

          // If canvas is available, composite text onto the image
          if (createCanvas) {
            try {
              const axios = require('axios');
              const response = await axios.get(pollinationsUrl, { responseType: 'arraybuffer', timeout: 30000 });
              const imageBuffer = Buffer.from(response.data, 'binary');

              const canvas = createCanvas(width, height);
              const ctx = canvas.getContext('2d');

              const bgImage = await loadImage(imageBuffer);
              ctx.drawImage(bgImage, 0, 0, width, height);

              // Dark gradient overlay for text readability
              const gradient = ctx.createLinearGradient(0, height * 0.55, 0, height);
              gradient.addColorStop(0, 'rgba(0,0,0,0)');
              gradient.addColorStop(1, 'rgba(0,0,0,0.78)');
              ctx.fillStyle = gradient;
              ctx.fillRect(0, 0, width, height);

              // Slide number pill
              ctx.fillStyle = primaryColor;
              ctx.beginPath();
              ctx.roundRect(40, 40, 70, 34, 17);
              ctx.fill();
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 16px Arial';
              ctx.fillText(`${index + 1} / ${slides.length}`, 55, 63);

              // Headline
              ctx.fillStyle = '#FFFFFF';
              ctx.font = `bold 52px Arial`;
              wrapText(ctx, slide.headline || '', 60, 720, 960, 62);

              // Body text
              ctx.fillStyle = 'rgba(255,255,255,0.85)';
              ctx.font = '28px Arial';
              wrapText(ctx, slide.bodyText || '', 60, 840, 960, 36);

              // CTA text on last slide
              if (slide.type === 'cta' && slide.ctaText) {
                ctx.fillStyle = primaryColor;
                ctx.font = 'bold 32px Arial';
                ctx.fillText(slide.ctaText, 60, 980);
              }

              // Brand watermark
              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              ctx.font = '18px Arial';
              ctx.fillText(brandName, width - 60 - ctx.measureText(brandName).width, height - 24);

              return canvas.toDataURL('image/jpeg', 0.92);
            } catch (canvasErr) {
              console.error(`Canvas composite failed for slide ${index + 1}:`, canvasErr);
              return pollinationsUrl; // fall back to raw Pollinations URL
            }
          }

          // No canvas — return Pollinations URL directly
          return pollinationsUrl;
        })
      );

      return {
        success: true,
        data: {
          contentType: 'carousel',
          carouselSlides,
          imageUrl: carouselSlides[0] || null // first slide as preview
        }
      };
    }

    // ── SINGLE IMAGE / STORY ──────────────────────────────────────
    // FIX: use content.imageDescription not content.visualPrompt
    const imagePrompt = content?.imageDescription
      || content?.content?.imageDescription
      || `${brandSettings?.visualStylePrompt || 'professional'} social media post`;

    const fullPrompt = `${imagePrompt}, ${brandSettings?.visualStylePrompt || ''}, professional photography, high quality, no text overlay, no watermarks`.trim();

    const seed = Math.floor(Math.random() * 99999);
    const squareUrl   = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=1024&height=1024&nologo=true&seed=${seed}`;
    const verticalUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=1024&height=1792&nologo=true&seed=${seed}`;
    const horizontalUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=1792&height=1024&nologo=true&seed=${seed}`;

    return {
      success: true,
      data: {
        contentType: contentType,
        imageUrl: squareUrl,
        imageUrls: {
          square: squareUrl,
          vertical: verticalUrl,
          horizontal: horizontalUrl
        }
      }
    };

  } catch (error: any) {
    console.error("Visual Director Error:", error);
    return { success: false, error: error.message, data: null };
  }
};
