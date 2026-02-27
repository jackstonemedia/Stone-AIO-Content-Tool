import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Filter, Calendar as CalendarIcon, List, Search, Edit, Clock, Trash2, Check, ChevronDown, ChevronUp, X } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';
import StatusPill from '../components/StatusPill';
import PlatformIcon from '../components/PlatformIcon';
import PostModeToggle from '../components/PostModeToggle';
import AddPostModal from '../components/AddPostModal';
import { Post } from '../types';

const Queue = () => {
  const { posts, brandSettings, updatePost, deletePost } = useAppContext();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isReviewPanelOpen, setIsReviewPanelOpen] = useState(true);

  // Filters (mock implementation for UI)
  const [platformFilter, setPlatformFilter] = useState('All Platforms');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');

  const filteredPosts = posts.filter(post => {
    if (platformFilter !== 'All Platforms' && post.platform !== platformFilter.toLowerCase()) return false;
    if (statusFilter !== 'All' && post.status !== statusFilter.toLowerCase()) return false;
    if (modeFilter !== 'All' && post.postMode !== modeFilter.toLowerCase()) return false;
    return true;
  });

  const reviewQueue = posts.filter(p => p.status === 'held-for-review');

  const handleDelete = (id: string) => {
    if (confirm('Delete this post?')) {
      deletePost(id);
    }
  };

  const handlePublishNow = (id: string) => {
    updatePost(id, { status: 'published', postMode: 'auto' });
  };

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">Content Queue</h1>
          <p className="text-[#8B949E]">Review, manage, and control every scheduled post</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] font-bold py-2 px-4 rounded flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          Add Manual Post
        </button>
      </div>

      {/* Global Mode Notice Bar */}
      <div className={clsx(
        "border-l-4 p-4 rounded-r mb-6 flex items-center gap-3",
        brandSettings.postingMode === 'auto' 
          ? "bg-[#0d1f12] border-[#3FB950]" 
          : "bg-[#1f1a0d] border-[#D29922]"
      )}>
        <span className={clsx(
          "px-2 py-0.5 rounded text-xs font-bold",
          brandSettings.postingMode === 'auto' 
            ? "bg-[#3FB950]/20 text-[#3FB950]" 
            : "bg-[#D29922]/20 text-[#D29922]"
        )}>
          {brandSettings.postingMode === 'auto' ? '● AUTO' : '⏸ MANUAL'}
        </span>
        <p className="text-sm text-[#E6EDF3]">
          {brandSettings.postingMode === 'auto'
            ? "Auto-posting is active. Posts will publish automatically unless individually set to Manual."
            : "Manual mode is on. Posts marked Auto will still auto-publish. All others await your approval."
          }
        </p>
      </div>

      {/* Manual Posts Dashboard Panel */}
      {reviewQueue.length > 0 && (
        <div className="mb-8 border-l-4 border-[#D29922] bg-[#161B22] rounded-r overflow-hidden">
          <div 
            className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#0D1117] transition-colors"
            onClick={() => setIsReviewPanelOpen(!isReviewPanelOpen)}
          >
            <h3 className="font-bold text-[#D29922] flex items-center gap-2">
              👤 Posts Awaiting Your Approval ({reviewQueue.length})
            </h3>
            {isReviewPanelOpen ? <ChevronUp size={20} className="text-[#8B949E]" /> : <ChevronDown size={20} className="text-[#8B949E]" />}
          </div>
          
          {isReviewPanelOpen && (
            <div className="p-4 border-t border-[#30363D] space-y-3">
              {reviewQueue.map(post => (
                <div key={post.id} className="flex items-center justify-between bg-[#0D1117] p-3 rounded border border-[#30363D]">
                  <div className="flex items-center gap-4">
                    <div className={clsx("w-10 h-10 rounded bg-gradient-to-br flex items-center justify-center", post.thumbnailGradient)}>
                      <PlatformIcon platform={post.platform} className="text-white" />
                    </div>
                    <div>
                      <p className="text-[#E6EDF3] text-sm font-medium line-clamp-1">{post.caption}</p>
                      <p className="text-[#8B949E] text-xs">Scheduled: {format(new Date(post.scheduledTime), 'MMM d, h:mm a')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handlePublishNow(post.id)}
                      className="px-3 py-1.5 bg-[#3FB950] hover:bg-[#34a043] text-white text-xs font-bold rounded flex items-center gap-1"
                    >
                      <Check size={14} /> Publish Now
                    </button>
                    <button 
                      onClick={() => handleDelete(post.id)}
                      className="p-1.5 border border-[#F85149] text-[#F85149] rounded hover:bg-[#F85149]/10"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-[#161B22] p-4 rounded-lg border border-[#30363D]">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-[#8B949E] text-sm">
            <Filter size={16} />
            <span>Filters:</span>
          </div>
          
          <select 
            value={platformFilter}
            onChange={e => setPlatformFilter(e.target.value)}
            className="bg-[#0D1117] border border-[#30363D] text-[#E6EDF3] text-sm rounded px-3 py-1.5 focus:border-[#4CC9F0] outline-none"
          >
            {['All Platforms', 'Instagram', 'TikTok', 'Twitter', 'Facebook', 'LinkedIn', 'YouTube'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>

          <select 
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[#0D1117] border border-[#30363D] text-[#E6EDF3] text-sm rounded px-3 py-1.5 focus:border-[#4CC9F0] outline-none"
          >
            {['All', 'Queued', 'Ready to Publish', 'Publishing', 'Published', 'Failed', 'Held for Review'].map(s => <option key={s} value={s.toLowerCase().replace(/ /g, '-')}>{s}</option>)}
          </select>

          <select 
            value={modeFilter}
            onChange={e => setModeFilter(e.target.value)}
            className="bg-[#0D1117] border border-[#30363D] text-[#E6EDF3] text-sm rounded px-3 py-1.5 focus:border-[#4CC9F0] outline-none"
          >
            {['All', 'Auto', 'Manual'].map(m => <option key={m} value={m.toLowerCase()}>{m}</option>)}
          </select>
        </div>

        <div className="flex bg-[#0D1117] rounded p-1 border border-[#30363D]">
          <button
            onClick={() => setViewMode('list')}
            className={clsx(
              "p-2 rounded transition-colors",
              viewMode === 'list' ? "bg-[#30363D] text-[#E6EDF3]" : "text-[#8B949E] hover:text-[#E6EDF3]"
            )}
          >
            <List size={18} />
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={clsx(
              "p-2 rounded transition-colors",
              viewMode === 'calendar' ? "bg-[#30363D] text-[#E6EDF3]" : "text-[#8B949E] hover:text-[#E6EDF3]"
            )}
          >
            <CalendarIcon size={18} />
          </button>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' ? (
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg overflow-hidden">
          {filteredPosts.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0D1117] text-[#8B949E] text-xs uppercase border-b border-[#30363D]">
                  <th className="p-4 font-medium">Thumbnail</th>
                  <th className="p-4 font-medium">Platform</th>
                  <th className="p-4 font-medium">Caption Preview</th>
                  <th className="p-4 font-medium">Scheduled Time</th>
                  <th className="p-4 font-medium">Post Mode</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#30363D]">
                {filteredPosts.map(post => (
                  <tr key={post.id} className="hover:bg-[#0D1117]/50 transition-colors group">
                    <td className="p-4">
                      <div className={clsx("w-[60px] h-[60px] rounded bg-gradient-to-br flex items-center justify-center shadow-inner", post.thumbnailGradient)}>
                        <PlatformIcon platform={post.platform} className="text-white opacity-80" size={24} />
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-[#E6EDF3]">
                        <PlatformIcon platform={post.platform} />
                        <span className="capitalize">{post.platform}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-[#8B949E] text-sm line-clamp-2 max-w-[240px]" title={post.caption}>
                        {post.caption}
                      </p>
                    </td>
                    <td className="p-4">
                      <div className="text-[#E6EDF3] text-sm">{format(new Date(post.scheduledTime), 'EEE MMM d')}</div>
                      <div className="text-[#8B949E] text-xs">{format(new Date(post.scheduledTime), 'h:mm a')}</div>
                    </td>
                    <td className="p-4">
                      <PostModeToggle 
                        mode={post.postMode} 
                        onChange={(newMode) => updatePost(post.id, { postMode: newMode })} 
                      />
                    </td>
                    <td className="p-4">
                      <StatusPill status={post.status} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {(post.status === 'held-for-review' || (post.status === 'ready-to-publish' && post.postMode === 'manual')) && (
                          <button 
                            onClick={() => handlePublishNow(post.id)}
                            className="p-2 bg-[#3FB950] text-white rounded hover:bg-[#34a043] transition-colors" 
                            title="Publish Now"
                          >
                            <Check size={16} />
                          </button>
                        )}
                        <button className="p-2 text-[#8B949E] hover:text-[#4CC9F0] transition-colors" title="Edit">
                          <Edit size={16} />
                        </button>
                        <button className="p-2 text-[#8B949E] hover:text-[#4CC9F0] transition-colors" title="Reschedule">
                          <Clock size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(post.id)}
                          className="p-2 text-[#8B949E] hover:text-[#F85149] transition-colors" 
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <CalendarIcon size={48} className="text-[#30363D] mb-4" />
              <h3 className="text-xl font-bold text-[#E6EDF3] mb-2">No posts match your filters</h3>
              <button 
                onClick={() => {
                  setPlatformFilter('All Platforms');
                  setStatusFilter('All');
                  setModeFilter('All');
                }}
                className="text-[#4CC9F0] hover:underline"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Calendar View Placeholder */
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-8 text-center min-h-[400px] flex flex-col items-center justify-center">
          <CalendarIcon size={64} className="text-[#30363D] mb-4" />
          <h3 className="text-xl font-bold text-[#E6EDF3] mb-2">Calendar View</h3>
          <p className="text-[#8B949E]">Monthly grid visualization coming soon.</p>
        </div>
      )}

      <AddPostModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </div>
  );
};

export default Queue;
