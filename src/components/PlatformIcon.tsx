import React from 'react';
import { Instagram, Twitter, Facebook, Linkedin, Youtube, Video, Image } from 'lucide-react';

// Custom TikTok icon since Lucide doesn't have it yet or it might be named differently
const TikTokIcon = ({ size = 16, className = "" }: { size?: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const PlatformIcon = ({ platform, size = 16, className = "" }: { platform: string, size?: number, className?: string }) => {
  const p = platform.toLowerCase();
  
  if (p.includes('instagram')) return <Instagram size={size} className={className} />;
  if (p.includes('tiktok')) return <TikTokIcon size={size} className={className} />;
  if (p.includes('twitter') || p.includes('x')) return <Twitter size={size} className={className} />;
  if (p.includes('facebook')) return <Facebook size={size} className={className} />;
  if (p.includes('linkedin')) return <Linkedin size={size} className={className} />;
  if (p.includes('youtube')) return <Youtube size={size} className={className} />;
  
  return <Image size={size} className={className} />;
};

export default PlatformIcon;
