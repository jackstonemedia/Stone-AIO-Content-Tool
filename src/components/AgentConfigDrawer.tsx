import React, { useState, useEffect } from 'react';
import { AgentStatus, AgentId } from '../types';
import { X, Plus, Save, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import clsx from 'clsx';

interface AgentConfigDrawerProps {
  agent: AgentStatus | null;
  isOpen: boolean;
  onClose: () => void;
}

const AgentConfigDrawer = ({ agent, isOpen, onClose }: AgentConfigDrawerProps) => {
  const { updateAgentConfig } = useAppContext();
  const [config, setConfig] = useState<Record<string, any>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (agent) {
      setConfig(agent.config || {});
    }
    setSaved(false);
  }, [agent]);

  if (!agent) return null;

  const handleSave = () => {
    updateAgentConfig(agent.id, config);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1500);
  };

  const handleChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const renderTagInput = (key: string, label: string) => {
    const tags: string[] = config[key] || [];
    const [input, setInput] = useState('');

    const addTag = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && input.trim()) {
        e.preventDefault();
        if (!tags.includes(input.trim())) {
          handleChange(key, [...tags, input.trim()]);
        }
        setInput('');
      }
    };

    const removeTag = (tagToRemove: string) => {
      handleChange(key, tags.filter(tag => tag !== tagToRemove));
    };

    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-[#E6EDF3] mb-2">{label}</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map(tag => (
            <span key={tag} className="bg-[#161B22] border border-[#30363D] px-2 py-1 rounded text-sm flex items-center gap-1">
              {tag}
              <button onClick={() => removeTag(tag)} className="hover:text-[#F85149]"><X size={12} /></button>
            </span>
          ))}
        </div>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={addTag}
          className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
          placeholder="Type and press Enter..."
        />
      </div>
    );
  };

  const renderSelect = (key: string, label: string, options: string[]) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-[#E6EDF3] mb-2">{label}</label>
      <select
        value={config[key] || ''}
        onChange={e => handleChange(key, e.target.value)}
        className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
      >
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  const renderCheckboxes = (key: string, label: string, options: string[]) => {
    const selected: string[] = config[key] || [];
    const toggle = (opt: string) => {
      if (selected.includes(opt)) {
        handleChange(key, selected.filter(s => s !== opt));
      } else {
        handleChange(key, [...selected, opt]);
      }
    };

    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-[#E6EDF3] mb-2">{label}</label>
        <div className="grid grid-cols-2 gap-2">
          {options.map(opt => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt)}
                className="accent-[#4CC9F0]"
              />
              <span className="text-sm text-[#8B949E]">{opt}</span>
            </label>
          ))}
        </div>
      </div>
    );
  };

  const renderToggle = (key: string, label: string, description?: string) => (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <label className="block text-sm font-medium text-[#E6EDF3]">{label}</label>
        {description && <p className="text-xs text-[#8B949E] mt-1">{description}</p>}
      </div>
      <button
        onClick={() => handleChange(key, !config[key])}
        className={clsx(
          "w-10 h-6 rounded-full relative transition-colors",
          config[key] ? "bg-[#4CC9F0]" : "bg-[#30363D]"
        )}
      >
        <div className={clsx(
          "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
          config[key] ? "left-5" : "left-1"
        )}></div>
      </button>
    </div>
  );

  const renderTextarea = (key: string, label: string) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-[#E6EDF3] mb-2">{label}</label>
      <textarea
        value={config[key] || ''}
        onChange={e => handleChange(key, e.target.value)}
        className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-24 resize-none"
      />
    </div>
  );

  const renderNumberInput = (key: string, label: string, min = 0, max = 100) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-[#E6EDF3] mb-2">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        value={config[key] || 0}
        onChange={e => handleChange(key, parseInt(e.target.value))}
        className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
      />
    </div>
  );

  const renderRange = (key: string, label: string, min = 0, max = 100) => (
    <div className="mb-6">
      <div className="flex justify-between mb-2">
        <label className="block text-sm font-medium text-[#E6EDF3]">{label}</label>
        <span className="text-sm text-[#4CC9F0] font-bold">{config[key]}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={config[key] || min}
        onChange={e => handleChange(key, parseInt(e.target.value))}
        className="w-full accent-[#4CC9F0]"
      />
    </div>
  );

  const renderContent = () => {
    switch (agent.id) {
      case 'trend-scout':
        return (
          <>
            {renderTagInput('keywords', 'Niche/Brand Keywords')}
            {renderTagInput('competitors', 'Competitor Handles')}
            {renderSelect('frequency', 'Run Frequency', ['Every 6 hours', 'Every 12 hours', 'Every 24 hours'])}
            {renderCheckboxes('platforms', 'Target Platforms', ['Instagram', 'TikTok', 'X/Twitter', 'YouTube', 'LinkedIn', 'Facebook'])}
            {renderRange('minTrendScore', 'Minimum Trend Score (1–100)', 1, 100)}
          </>
        );
      case 'content-writer':
        return (
          <>
            {renderSelect('voice', 'Brand Voice', ['Professional', 'Casual', 'Hype & Energetic', 'Educational', 'Storytelling'])}
            {renderCheckboxes('types', 'Content Types to Generate', ['Short Caption', 'Video Script', 'Thread', 'Long-form Post'])}
            {renderTextarea('phrases', 'Brand Phrases & Hooks')}
            {renderTextarea('forbidden', 'Forbidden Topics/Words')}
            {renderSelect('cta', 'Call-to-Action Style', ['Link in Bio', 'Comment Below', 'DM Us', 'Save This', 'No CTA'])}
          </>
        );
      case 'visual-director':
        return (
          <>
            {renderTextarea('prompt', 'Visual Style Prompt')}
            {renderCheckboxes('ratios', 'Aspect Ratios', ['1:1 Square', '9:16 Vertical', '16:9 Landscape'])}
            {renderToggle('textOverlay', 'Include Text Overlay')}
            {renderToggle('watermark', 'Add Brand Watermark')}
            {renderSelect('quality', 'Image Quality', ['Standard', 'High', 'Ultra'])}
          </>
        );
      case 'caption-hashtag':
        return (
          <>
            {renderNumberInput('hashtagsCount', 'Hashtags Per Post', 1, 30)}
            {renderToggle('emojis', 'Include Emojis')}
            {renderSelect('strategy', 'Hashtag Strategy', ['Niche Only', 'Mix', 'Viral Only'])}
            {renderNumberInput('igMaxChar', 'Instagram Caption Max Characters', 0, 2200)}
            {renderNumberInput('twitterMaxChar', 'X/Twitter Max Characters', 0, 280)}
            {renderToggle('firstComment', 'Hashtags in First Comment (Instagram)')}
          </>
        );
      case 'scheduler':
        return (
          <>
            {renderSelect('timezone', 'Your Timezone', ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo'])}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Posts Per Day</label>
              <div className="grid grid-cols-2 gap-4">
                {['instagram', 'tiktok', 'twitter', 'linkedin', 'facebook'].map(platform => (
                  <div key={platform}>
                    <label className="text-xs text-[#8B949E] capitalize">{platform}</label>
                    <input
                      type="number"
                      value={config.postsPerDay?.[platform] || 0}
                      onChange={e => handleChange('postsPerDay', { ...config.postsPerDay, [platform]: parseInt(e.target.value) })}
                      className="w-full bg-[#0D1117] border border-[#30363D] rounded px-2 py-1 text-[#E6EDF3] text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {renderSelect('blackoutStart', 'Blackout Start', ['20:00', '21:00', '22:00', '23:00', '00:00'])}
              {renderSelect('blackoutEnd', 'Blackout End', ['06:00', '07:00', '08:00', '09:00', '10:00'])}
            </div>
          </>
        );
      case 'publisher':
        return (
          <>
            {renderCheckboxes('activePlatforms', 'Active Platforms', ['Instagram', 'TikTok', 'X/Twitter', 'Facebook', 'LinkedIn', 'YouTube', 'Pinterest', 'Threads'])}
            {renderSelect('retry', 'Retry Failed Posts', ['No retry', 'Retry once', 'Retry 3 times'])}
            {renderToggle('notifySuccess', 'Notify on Success')}
            {renderToggle('notifyFailure', 'Notify on Failure')}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Default Post Mode</label>
              <div className="space-y-2">
                {['Auto', 'Manual'].map(mode => (
                  <label key={mode} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="defaultMode"
                      checked={config.defaultMode === mode}
                      onChange={() => handleChange('defaultMode', mode)}
                      className="accent-[#4CC9F0]"
                    />
                    <span className="text-sm text-[#E6EDF3]">{mode === 'Auto' ? 'Auto — Publish on schedule automatically' : 'Manual — Hold all posts for my approval'}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-[#8B949E] mt-2">This sets the default for NEW posts. You can still override each post individually in the Content Queue.</p>
            </div>
          </>
        );
      case 'analytics':
        return (
          <>
            {renderSelect('frequency', 'Pull Frequency', ['Every 12h', 'Every 24h', 'Every 48h'])}
            {renderCheckboxes('kpis', 'KPIs to Track', ['Likes', 'Comments', 'Shares', 'Saves', 'Reach', 'Impressions', 'Follower Growth'])}
            {renderNumberInput('threshold', 'Good Engagement Threshold (%)', 0, 100)}
            {renderToggle('autoAdjust', 'Auto-adjust strategy based on performance', 'Updates Agent 1 and 2 settings automatically based on top-performing content patterns')}
            {renderToggle('emailReports', 'Email weekly performance reports')}
          </>
        );
      default:
        return <p className="text-[#8B949E]">No configuration available.</p>;
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={clsx(
          "fixed inset-0 bg-black/50 z-40 transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className={clsx(
        "fixed top-0 right-0 h-full w-[480px] bg-[#161B22] border-l border-[#30363D] z-50 shadow-2xl transform transition-transform duration-300 flex flex-col",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="p-6 border-b border-[#30363D] flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#E6EDF3]">Configure {agent.name}</h2>
            <p className="text-sm text-[#8B949E]">Adjust parameters for this agent</p>
          </div>
          <button onClick={onClose} className="text-[#8B949E] hover:text-[#E6EDF3]">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </div>

        <div className="p-6 border-t border-[#30363D]">
          <button
            onClick={handleSave}
            className={clsx(
              "w-full py-3 rounded font-bold flex items-center justify-center gap-2 transition-all",
              saved ? "bg-[#3FB950] text-white" : "bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117]"
            )}
          >
            {saved ? <><Check size={20} /> Settings Saved</> : <><Save size={20} /> Save Settings</>}
          </button>
        </div>
      </div>
    </>
  );
};

export default AgentConfigDrawer;
