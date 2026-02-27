import React, { useState } from 'react';
import { X, Upload, Calendar, Clock, Bot, User } from 'lucide-react';
import { Post, PostingMode } from '../types';
import { useAppContext } from '../context/AppContext';
import clsx from 'clsx';

interface AddPostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddPostModal = ({ isOpen, onClose }: AddPostModalProps) => {
  const { addPost, brandSettings } = useAppContext();
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashtagInput, setHashtagInput] = useState('');
  const [postMode, setPostMode] = useState<PostingMode>(brandSettings.postingMode);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  if (!isOpen) return null;

  const handleAddPlatform = (p: string) => {
    if (platforms.includes(p)) {
      setPlatforms(platforms.filter(plat => plat !== p));
    } else {
      setPlatforms([...platforms, p]);
    }
  };

  const handleAddHashtag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && hashtagInput.trim()) {
      e.preventDefault();
      if (!hashtags.includes(hashtagInput.trim())) {
        setHashtags([...hashtags, hashtagInput.trim()]);
      }
      setHashtagInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const scheduledTime = date && time ? new Date(`${date}T${time}`).toISOString() : new Date().toISOString();

    platforms.forEach(platform => {
      const newPost: Post = {
        id: Math.random().toString(36).substr(2, 9),
        platform: platform.toLowerCase(),
        caption,
        hashtags,
        scheduledTime,
        postMode,
        status: postMode === 'manual' ? 'held-for-review' : 'queued',
        thumbnailGradient: 'from-gray-700 to-gray-900', // Placeholder
        contentType: 'image'
      };
      addPost(newPost);
    });

    onClose();
  };

  const availablePlatforms = ['Instagram', 'TikTok', 'Twitter', 'Facebook', 'LinkedIn', 'YouTube', 'Pinterest', 'Threads'];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#161B22] border border-[#30363D] rounded-lg w-full max-w-2xl shadow-2xl my-8">
        <div className="p-6 border-b border-[#30363D] flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#E6EDF3]">Add Post to Queue</h2>
          <button onClick={onClose} className="text-[#8B949E] hover:text-[#E6EDF3]">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Platforms */}
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Select Platforms</label>
            <div className="flex flex-wrap gap-2">
              {availablePlatforms.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleAddPlatform(p)}
                  className={clsx(
                    "px-3 py-1.5 rounded-full text-sm border transition-all",
                    platforms.includes(p)
                      ? "bg-[#4CC9F0]/20 border-[#4CC9F0] text-[#4CC9F0]"
                      : "bg-[#0D1117] border-[#30363D] text-[#8B949E] hover:border-[#8B949E]"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Image Upload */}
          <div className="border-2 border-dashed border-[#30363D] rounded-lg p-8 text-center hover:border-[#4CC9F0]/50 transition-colors cursor-pointer bg-[#0D1117]/50">
            <Upload className="mx-auto text-[#8B949E] mb-2" size={32} />
            <p className="text-[#E6EDF3] font-medium">Drag and drop media here</p>
            <p className="text-sm text-[#8B949E]">or click to browse</p>
          </div>

          {/* Caption */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="block text-sm font-medium text-[#E6EDF3]">Caption</label>
              <span className={clsx("text-xs", caption.length > 2000 ? "text-[#F85149]" : "text-[#8B949E]")}>
                {caption.length} chars
              </span>
            </div>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-32 resize-none"
              placeholder="Write your caption here..."
            />
          </div>

          {/* Hashtags */}
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Hashtags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {hashtags.map(tag => (
                <span key={tag} className="bg-[#161B22] border border-[#30363D] px-2 py-1 rounded text-sm flex items-center gap-1 text-[#4CC9F0]">
                  #{tag}
                  <button type="button" onClick={() => setHashtags(hashtags.filter(t => t !== tag))} className="hover:text-[#F85149]"><X size={12} /></button>
                </span>
              ))}
            </div>
            <input
              type="text"
              value={hashtagInput}
              onChange={e => setHashtagInput(e.target.value)}
              onKeyDown={handleAddHashtag}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
              placeholder="Type hashtag and press Enter..."
            />
          </div>

          {/* Schedule */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 text-[#8B949E]" size={16} />
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-10 pr-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Time</label>
              <div className="relative">
                <Clock className="absolute left-3 top-2.5 text-[#8B949E]" size={16} />
                <input
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-10 pr-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Post Mode Selector */}
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-3">Post Mode</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                onClick={() => setPostMode('auto')}
                className={clsx(
                  "p-4 rounded-lg border-2 cursor-pointer transition-all",
                  postMode === 'auto' 
                    ? "bg-[#4CC9F0]/10 border-[#4CC9F0]" 
                    : "bg-[#0D1117] border-[#30363D] hover:border-[#8B949E]"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Bot className={postMode === 'auto' ? "text-[#4CC9F0]" : "text-[#8B949E]"} />
                  <span className={clsx("font-bold", postMode === 'auto' ? "text-[#E6EDF3]" : "text-[#8B949E]")}>🤖 Auto-Post</span>
                </div>
                <p className="text-sm text-[#8B949E]">Publish this post automatically at the scheduled time.</p>
              </div>

              <div 
                onClick={() => setPostMode('manual')}
                className={clsx(
                  "p-4 rounded-lg border-2 cursor-pointer transition-all",
                  postMode === 'manual' 
                    ? "bg-[#D29922]/10 border-[#D29922]" 
                    : "bg-[#0D1117] border-[#30363D] hover:border-[#8B949E]"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <User className={postMode === 'manual' ? "text-[#D29922]" : "text-[#8B949E]"} />
                  <span className={clsx("font-bold", postMode === 'manual' ? "text-[#E6EDF3]" : "text-[#8B949E]")}>👤 Manual Post</span>
                </div>
                <p className="text-sm text-[#8B949E]">Hold this post for your approval before it goes live.</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-[#30363D]">
            <button
              type="submit"
              className="flex-1 bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] font-bold py-3 px-4 rounded transition-colors"
            >
              Add to Queue
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-[#8B949E] hover:text-[#E6EDF3] font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPostModal;
