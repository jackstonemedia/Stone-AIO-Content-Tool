import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Search, Filter, Grid, List, MoreHorizontal, Image, Video, Layers } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';
import StatusPill from '../components/StatusPill';
import PlatformIcon from '../components/PlatformIcon';
import PostDetailModal from '../components/PostDetailModal';
import { Post } from '../types';

const Library = () => {
  const { posts, updatePost, deletePost } = useAppContext();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const filteredPosts = posts.filter(post => 
    post.caption.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenDetail = (post: Post) => {
    setSelectedPost(post);
    setIsDetailOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Delete this post?')) {
      deletePost(id);
    }
  };

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">Content Library</h1>
          <p className="text-[#8B949E]">All generated drafts and published content</p>
        </div>
        <div className="flex bg-[#161B22] rounded p-1 border border-[#30363D]">
          <button
            onClick={() => setViewMode('grid')}
            className={clsx(
              "p-2 rounded transition-colors",
              viewMode === 'grid' ? "bg-[#30363D] text-[#E6EDF3]" : "text-[#8B949E] hover:text-[#E6EDF3]"
            )}
          >
            <Grid size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={clsx(
              "p-2 rounded transition-colors",
              viewMode === 'list' ? "bg-[#30363D] text-[#E6EDF3]" : "text-[#8B949E] hover:text-[#E6EDF3]"
            )}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-4 mb-6 bg-[#161B22] p-4 rounded-lg border border-[#30363D]">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 text-[#8B949E]" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search captions..."
            className="w-full bg-[#0D1117] border border-[#30363D] rounded pl-10 pr-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
          />
        </div>
        
        <div className="flex items-center gap-2 text-[#8B949E] text-sm">
          <Filter size={16} />
          <span>Filters:</span>
        </div>
        
        <select className="bg-[#0D1117] border border-[#30363D] text-[#E6EDF3] text-sm rounded px-3 py-2 focus:border-[#4CC9F0] outline-none">
          <option>All Platforms</option>
          <option>Instagram</option>
          <option>TikTok</option>
          <option>Twitter</option>
        </select>

        <select className="bg-[#0D1117] border border-[#30363D] text-[#E6EDF3] text-sm rounded px-3 py-2 focus:border-[#4CC9F0] outline-none">
          <option>All Statuses</option>
          <option>Draft</option>
          <option>Published</option>
        </select>
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map(post => (
          <div 
            key={post.id} 
            onClick={() => handleOpenDetail(post)}
            className="bg-[#161B22] border border-[#30363D] rounded-lg overflow-hidden hover:border-[#4CC9F0]/50 transition-all cursor-pointer group"
          >
            {/* Image Area */}
            <div className={clsx("aspect-video w-full bg-gradient-to-br flex items-center justify-center relative", post.thumbnailGradient)}>
              <div className="absolute top-3 left-3">
                <span className={clsx(
                  "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border",
                  post.postMode === 'auto' 
                    ? "bg-blue-500/20 border-blue-500/30 text-white" 
                    : "bg-amber-500/20 border-amber-500/30 text-white"
                )}>
                  {post.postMode === 'auto' ? '🤖 Auto' : '👤 Manual'}
                </span>
              </div>
              {post.contentType === 'video' ? <Video className="text-white drop-shadow-lg" size={32} /> : 
               post.contentType === 'carousel' ? <Layers className="text-white drop-shadow-lg" size={32} /> :
               <Image className="text-white drop-shadow-lg" size={32} />}
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <PlatformIcon platform={post.platform} className="text-[#E6EDF3]" />
                  <span className="text-xs text-[#8B949E] capitalize">{post.platform}</span>
                </div>
                <StatusPill status={post.status} />
              </div>

              <p className="text-[#E6EDF3] text-sm line-clamp-2 mb-4 min-h-[40px]">
                {post.caption}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-[#30363D]">
                <span className="text-xs text-[#8B949E]">
                  {format(new Date(post.scheduledTime), 'MMM d, yyyy')}
                </span>
                
                <div className="relative group/menu">
                  <button className="p-1 text-[#8B949E] hover:text-[#E6EDF3]">
                    <MoreHorizontal size={16} />
                  </button>
                  {/* Dropdown Menu (Hover-based for simplicity) */}
                  <div className="absolute right-0 bottom-full mb-2 w-40 bg-[#0D1117] border border-[#30363D] rounded shadow-xl opacity-0 group-hover/menu:opacity-100 pointer-events-none group-hover/menu:pointer-events-auto transition-opacity z-10">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleOpenDetail(post); }}
                      className="w-full text-left px-4 py-2 text-sm text-[#E6EDF3] hover:bg-[#161B22]"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={(e) => handleDelete(e, post.id)}
                      className="w-full text-left px-4 py-2 text-sm text-[#F85149] hover:bg-[#161B22]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PostDetailModal 
        post={selectedPost} 
        isOpen={isDetailOpen} 
        onClose={() => setIsDetailOpen(false)} 
      />
    </div>
  );
};

export default Library;
