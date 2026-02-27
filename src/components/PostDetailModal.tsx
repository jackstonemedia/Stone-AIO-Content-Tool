import React, { useState } from 'react';
import { Post, PostingMode } from '../types';
import { X, Calendar, Clock, BarChart2, Hash, Edit, Copy, Trash2, Check, Bot, User } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import clsx from 'clsx';
import StatusPill from './StatusPill';
import PlatformIcon from './PlatformIcon';
import { format } from 'date-fns';

interface PostDetailModalProps {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
}

const PostDetailModal = ({ post, isOpen, onClose }: PostDetailModalProps) => {
  const { updatePost, deletePost } = useAppContext();
  const [activeTab, setActiveTab] = useState('preview');

  if (!post || !isOpen) return null;

  const handleModeChange = (mode: PostingMode) => {
    updatePost(post.id, { postMode: mode });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this post?')) {
      deletePost(post.id);
      onClose();
    }
  };

  const handlePublishNow = () => {
    updatePost(post.id, { status: 'published', postMode: 'auto' });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-[#161B22] border border-[#30363D] rounded-lg w-full max-w-5xl h-[85vh] shadow-2xl flex overflow-hidden">
        
        {/* Left Column - Preview */}
        <div className="w-[60%] border-r border-[#30363D] flex flex-col bg-[#0D1117]">
          <div className="p-4 border-b border-[#30363D] flex items-center justify-between">
            <h3 className="font-bold text-[#E6EDF3]">Post Preview</h3>
            <div className="flex gap-2">
              {['Instagram', 'TikTok', 'Twitter', 'Facebook', 'LinkedIn'].map(p => (
                <button
                  key={p}
                  className={clsx(
                    "p-2 rounded hover:bg-[#30363D] transition-colors",
                    post.platform.toLowerCase() === p.toLowerCase() ? "bg-[#30363D] text-[#4CC9F0]" : "text-[#8B949E]"
                  )}
                >
                  <PlatformIcon platform={p} size={18} />
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center justify-center bg-[#0D1117]">
            <div className="w-full max-w-md bg-white text-black rounded-lg overflow-hidden shadow-lg">
              {/* Mock Social Post UI */}
              <div className="p-3 flex items-center gap-2 border-b border-gray-100">
                <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                <div className="text-sm font-bold">stone.aio</div>
              </div>
              
              <div className={clsx("aspect-square w-full bg-gradient-to-br flex items-center justify-center", post.thumbnailGradient)}>
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt="Post content" className="w-full h-full object-cover" />
                ) : (
                  <PlatformIcon platform={post.platform} size={64} className="text-white/50" />
                )}
              </div>
              
              <div className="p-4">
                <div className="flex gap-4 mb-3">
                  <div className="w-6 h-6 rounded-full border border-black"></div>
                  <div className="w-6 h-6 rounded-full border border-black"></div>
                  <div className="w-6 h-6 rounded-full border border-black"></div>
                </div>
                <p className="text-sm mb-2">
                  <span className="font-bold mr-2">stone.aio</span>
                  {post.caption}
                </p>
                <p className="text-xs text-gray-500 uppercase">2 hours ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Details & Controls */}
        <div className="w-[40%] flex flex-col bg-[#161B22]">
          <div className="p-6 border-b border-[#30363D] flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <StatusPill status={post.status} />
                <span className="text-sm text-[#8B949E] flex items-center gap-1">
                  <Calendar size={14} />
                  {format(new Date(post.scheduledTime), 'MMM d, yyyy · h:mm a')}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="text-[#8B949E] hover:text-[#E6EDF3]">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Post Mode Control */}
            <div className={clsx(
              "p-6 rounded-lg border-2 transition-all",
              post.postMode === 'auto' 
                ? "bg-[#4CC9F0]/5 border-[#4CC9F0]/30" 
                : "bg-[#D29922]/5 border-[#D29922]/30"
            )}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  {post.postMode === 'auto' ? <Bot className="text-[#4CC9F0]" /> : <User className="text-[#D29922]" />}
                  <span className={clsx("text-lg font-bold", post.postMode === 'auto' ? "text-[#4CC9F0]" : "text-[#D29922]")}>
                    {post.postMode === 'auto' ? 'Auto-Post Mode' : 'Manual Approval Mode'}
                  </span>
                </div>
                
                <button
                  onClick={() => handleModeChange(post.postMode === 'auto' ? 'manual' : 'auto')}
                  className={clsx(
                    "px-3 py-1 rounded-full text-xs font-bold border transition-colors",
                    post.postMode === 'auto' 
                      ? "border-[#4CC9F0] text-[#4CC9F0] hover:bg-[#4CC9F0]/10" 
                      : "border-[#D29922] text-[#D29922] hover:bg-[#D29922]/10"
                  )}
                >
                  Switch to {post.postMode === 'auto' ? 'Manual' : 'Auto'}
                </button>
              </div>
              
              <p className="text-[#E6EDF3] mb-4">
                {post.postMode === 'auto' 
                  ? `This post is set to publish automatically on ${format(new Date(post.scheduledTime), 'MMM d at h:mm a')}.`
                  : "This post is currently on hold. It will not publish until you approve it."
                }
              </p>

              {post.postMode === 'manual' && post.status !== 'published' && (
                <button 
                  onClick={handlePublishNow}
                  className="w-full py-3 bg-[#3FB950] hover:bg-[#34a043] text-white font-bold rounded flex items-center justify-center gap-2 transition-colors"
                >
                  <Check size={20} />
                  Approve & Publish Now
                </button>
              )}
            </div>

            {/* Hashtags */}
            <div>
              <h4 className="text-sm font-bold text-[#8B949E] uppercase mb-3 flex items-center gap-2">
                <Hash size={14} /> Hashtags Used
              </h4>
              <div className="flex flex-wrap gap-2">
                {post.hashtags?.map(tag => (
                  <span key={tag} className="text-sm text-[#4CC9F0] bg-[#4CC9F0]/10 px-2 py-1 rounded">
                    #{tag}
                  </span>
                )) || <span className="text-[#8B949E] text-sm">No hashtags</span>}
              </div>
            </div>

            {/* Performance Stats */}
            {post.status === 'published' && (
              <div>
                <h4 className="text-sm font-bold text-[#8B949E] uppercase mb-3 flex items-center gap-2">
                  <BarChart2 size={14} /> Performance
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-[#0D1117] p-3 rounded border border-[#30363D] text-center">
                    <div className="text-xl font-bold text-[#E6EDF3]">1.2k</div>
                    <div className="text-xs text-[#8B949E]">Likes</div>
                  </div>
                  <div className="bg-[#0D1117] p-3 rounded border border-[#30363D] text-center">
                    <div className="text-xl font-bold text-[#E6EDF3]">45</div>
                    <div className="text-xs text-[#8B949E]">Comments</div>
                  </div>
                  <div className="bg-[#0D1117] p-3 rounded border border-[#30363D] text-center">
                    <div className="text-xl font-bold text-[#E6EDF3]">8.5%</div>
                    <div className="text-xs text-[#8B949E]">Engagement</div>
                  </div>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div>
              <h4 className="text-sm font-bold text-[#8B949E] uppercase mb-3 flex items-center gap-2">
                <Clock size={14} /> Status Timeline
              </h4>
              <div className="space-y-4 relative pl-4 border-l border-[#30363D]">
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-[#3FB950]"></div>
                  <p className="text-sm text-[#E6EDF3]">Scheduled for {format(new Date(post.scheduledTime), 'MMM d, h:mm a')}</p>
                  <p className="text-xs text-[#8B949E]">by Scheduler Agent</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-[#30363D]"></div>
                  <p className="text-sm text-[#8B949E]">Created</p>
                  <p className="text-xs text-[#8B949E]">{format(subDays(new Date(post.scheduledTime), 1), 'MMM d, h:mm a')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t border-[#30363D] grid grid-cols-3 gap-4">
            <button className="flex items-center justify-center gap-2 py-2 border border-[#30363D] rounded text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#30363D]">
              <Edit size={16} /> Edit
            </button>
            <button className="flex items-center justify-center gap-2 py-2 border border-[#30363D] rounded text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#30363D]">
              <Copy size={16} /> Duplicate
            </button>
            <button 
              onClick={handleDelete}
              className="flex items-center justify-center gap-2 py-2 border border-[#30363D] rounded text-[#F85149] hover:bg-[#F85149]/10 hover:border-[#F85149]"
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetailModal;
