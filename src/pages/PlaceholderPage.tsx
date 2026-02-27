import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  icon: LucideIcon;
}

const PlaceholderPage = ({ title, icon: Icon }: PlaceholderPageProps) => {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-8">
      <div className="bg-[#161B22] p-8 rounded-full mb-6 border border-[#30363D]">
        <Icon size={64} className="text-[#4CC9F0]" />
      </div>
      <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">{title}</h1>
      <p className="text-[#8B949E] text-lg">Coming soon — building in next steps.</p>
    </div>
  );
};

export default PlaceholderPage;
