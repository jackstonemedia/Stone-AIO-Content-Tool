import React from 'react';
import { PostingMode } from '../types';
import clsx from 'clsx';
import { Bot, User } from 'lucide-react';

interface PostModeToggleProps {
  mode: PostingMode;
  onChange: (mode: PostingMode) => void;
  size?: 'sm' | 'md';
}

const PostModeToggle = ({ mode, onChange, size = 'sm' }: PostModeToggleProps) => {
  const isAuto = mode === 'auto';
  
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onChange(isAuto ? 'manual' : 'auto');
      }}
      className={clsx(
        "flex items-center gap-1.5 rounded-full border transition-all group relative",
        size === 'sm' ? "px-2 py-0.5 text-xs" : "px-3 py-1.5 text-sm",
        isAuto 
          ? "bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20" 
          : "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
      )}
      title={`Override: this post will ${isAuto ? 'auto-publish on schedule' : 'hold for your approval'} regardless of global mode`}
    >
      {isAuto ? <Bot size={size === 'sm' ? 12 : 16} /> : <User size={size === 'sm' ? 12 : 16} />}
      <span className="font-medium">{isAuto ? 'Auto' : 'Manual'}</span>
      
      {/* Toggle Switch Visual */}
      <div className={clsx(
        "w-6 h-3 rounded-full relative transition-colors ml-1",
        isAuto ? "bg-blue-500/50" : "bg-amber-500/50"
      )}>
        <div className={clsx(
          "absolute top-0.5 w-2 h-2 rounded-full bg-white transition-all",
          isAuto ? "left-3.5" : "left-0.5"
        )}></div>
      </div>
    </button>
  );
};

export default PostModeToggle;
