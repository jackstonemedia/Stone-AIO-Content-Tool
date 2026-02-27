import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Save, Check, Upload, Bot, User, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { BrandSettings } from '../types';

const Settings = () => {
  const { brandSettings, updateBrandSettings } = useAppContext();
  const [formData, setFormData] = useState<BrandSettings>(brandSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Sync with context on mount
  useEffect(() => {
    setFormData(brandSettings);
  }, [brandSettings]);

  const handleChange = (key: keyof BrandSettings, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!formData.brandName) {
      alert('Brand Name is required');
      return;
    }

    setSaving(true);
    await updateBrandSettings(formData);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const TagInput = ({ label, fieldKey }: { label: string, fieldKey: keyof BrandSettings }) => {
    const tags: string[] = (formData[fieldKey] as string[]) || [];
    const [input, setInput] = useState('');

    const addTag = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && input.trim()) {
        e.preventDefault();
        if (!tags.includes(input.trim())) {
          handleChange(fieldKey, [...tags, input.trim()]);
        }
        setInput('');
      }
    };

    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-[#E6EDF3] mb-2">{label}</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map(tag => (
            <span key={tag} className="bg-[#161B22] border border-[#30363D] px-2 py-1 rounded text-sm flex items-center gap-1 text-[#4CC9F0]">
              {tag}
              <button 
                onClick={() => handleChange(fieldKey, tags.filter(t => t !== tag))}
                className="hover:text-[#F85149]"
              >
                ×
              </button>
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

  return (
    <div className="pb-24 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">Brand Settings</h1>
        <p className="text-[#8B949E]">These settings guide every piece of content Stone AIO creates for you</p>
      </div>

      {/* SECTION 1: Brand Identity */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-6 flex items-center gap-2">
          <span className="text-2xl">🏷️</span> Brand Identity
        </h2>
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Brand Name</label>
            <input
              type="text"
              value={formData.brandName}
              onChange={e => handleChange('brandName', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Brand Description</label>
            <textarea
              value={formData.brandDescription || ''}
              onChange={e => handleChange('brandDescription', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-24 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Website URL</label>
            <input
              type="url"
              value={formData.websiteUrl || ''}
              onChange={e => handleChange('websiteUrl', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Brand Logo</label>
            <div className="border-2 border-dashed border-[#30363D] rounded-lg p-8 text-center hover:border-[#4CC9F0]/50 transition-colors cursor-pointer bg-[#0D1117]/50">
              <Upload className="mx-auto text-[#8B949E] mb-2" size={24} />
              <p className="text-[#E6EDF3] font-medium">Click to upload logo</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Content Strategy */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-6 flex items-center gap-2">
          <span className="text-2xl">🎯</span> Content Strategy
        </h2>
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6">
          <TagInput label="Primary Keywords" fieldKey="primaryKeywords" />
          <TagInput label="Secondary Keywords" fieldKey="secondaryKeywords" />
          <TagInput label="Competitor Handles to Monitor" fieldKey="competitors" />
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Primary Niche</label>
            <select
              value={formData.primaryNiche || ''}
              onChange={e => handleChange('primaryNiche', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
            >
              {['E-commerce', 'Lifestyle', 'Finance', 'Tech', 'Fashion', 'Food & Bev', 'Fitness', 'Entertainment', 'Education', 'Real Estate', 'Other'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Your Unique Selling Points</label>
            <textarea
              value={formData.uniqueSellingPoints || ''}
              onChange={e => handleChange('uniqueSellingPoints', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-24 resize-none"
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: Voice & Tone */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-6 flex items-center gap-2">
          <span className="text-2xl">🎙️</span> Voice & Tone
        </h2>
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Primary Brand Voice</label>
            <select
              value={formData.primaryVoice || ''}
              onChange={e => handleChange('primaryVoice', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
            >
              {['Professional', 'Casual', 'Hype & Energetic', 'Inspirational', 'Educational', 'Humorous'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Brand Voice Description</label>
            <textarea
              value={formData.voiceDescription || ''}
              onChange={e => handleChange('voiceDescription', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-24 resize-none"
            />
          </div>

          <TagInput label="Phrases to ALWAYS use" fieldKey="phrasesToUse" />
          <TagInput label="Phrases to NEVER use" fieldKey="phrasesToAvoid" />

          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-medium text-[#E6EDF3]">Use industry jargon?</label>
            <button
              onClick={() => handleChange('useJargon', !formData.useJargon)}
              className={clsx(
                "w-10 h-6 rounded-full relative transition-colors",
                formData.useJargon ? "bg-[#4CC9F0]" : "bg-[#30363D]"
              )}
            >
              <div className={clsx("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", formData.useJargon ? "left-5" : "left-1")}></div>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-[#E6EDF3]">Allow profanity?</label>
              {formData.allowProfanity && <span className="text-xs text-[#D29922] bg-[#D29922]/10 px-2 py-0.5 rounded border border-[#D29922]/30 flex items-center gap-1"><AlertTriangle size={10} /> Warning</span>}
            </div>
            <button
              onClick={() => handleChange('allowProfanity', !formData.allowProfanity)}
              className={clsx(
                "w-10 h-6 rounded-full relative transition-colors",
                formData.allowProfanity ? "bg-[#D29922]" : "bg-[#30363D]"
              )}
            >
              <div className={clsx("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", formData.allowProfanity ? "left-5" : "left-1")}></div>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: Visual Identity */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-6 flex items-center gap-2">
          <span className="text-2xl">🎨</span> Visual Identity
        </h2>
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Visual Style Prompt</label>
            <textarea
              value={formData.visualStylePrompt || ''}
              onChange={e => handleChange('visualStylePrompt', e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-32 resize-none"
              placeholder="e.g. dark luxury aesthetic, cinematic moody lighting, deep black and stone textures, premium product photography, subtle blue neon accents, ultra sharp 4K quality"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Primary Brand Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.primaryColor || '#000000'}
                  onChange={e => handleChange('primaryColor', e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-none p-0"
                />
                <input
                  type="text"
                  value={formData.primaryColor || '#000000'}
                  onChange={e => handleChange('primaryColor', e.target.value)}
                  className="bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] w-full"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Secondary Brand Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.secondaryColor || '#ffffff'}
                  onChange={e => handleChange('secondaryColor', e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-none p-0"
                />
                <input
                  type="text"
                  value={formData.secondaryColor || '#ffffff'}
                  onChange={e => handleChange('secondaryColor', e.target.value)}
                  className="bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] w-full"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#E6EDF3] mb-3">Preferred Visual Style</label>
            <div className="grid grid-cols-2 gap-4">
              {['Modern Minimal', 'Bold & Loud', 'Classic Elegant', 'Playful & Bright'].map(style => (
                <label key={style} className="flex items-center gap-3 p-3 border border-[#30363D] rounded cursor-pointer hover:bg-[#0D1117]">
                  <input
                    type="radio"
                    name="visualStyle"
                    checked={formData.preferredVisualStyle === style}
                    onChange={() => handleChange('preferredVisualStyle', style)}
                    className="accent-[#4CC9F0]"
                  />
                  <span className="text-[#E6EDF3]">{style}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Posting Rules */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-[#E6EDF3] mb-6 flex items-center gap-2">
          <span className="text-2xl">⚙️</span> Posting Rules
        </h2>
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6">
          <label className="block text-sm font-medium text-[#E6EDF3] mb-4">Global Posting Mode</label>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-2">
            {/* Auto Mode Card */}
            <div 
              onClick={() => handleChange('postingMode', 'auto')}
              className={clsx(
                "p-6 rounded-lg border-2 cursor-pointer transition-all relative overflow-hidden",
                formData.postingMode === 'auto' 
                  ? "bg-[#4CC9F0]/10 border-[#4CC9F0]" 
                  : "bg-[#0D1117] border-[#30363D] hover:border-[#8B949E]"
              )}
            >
              <div className="flex items-center gap-3 mb-3">
                <Bot className={formData.postingMode === 'auto' ? "text-[#4CC9F0]" : "text-[#8B949E]"} size={24} />
                <h3 className={clsx("text-lg font-bold", formData.postingMode === 'auto' ? "text-[#E6EDF3]" : "text-[#8B949E]")}>
                  Auto-Post Mode
                </h3>
              </div>
              <p className="text-sm text-[#8B949E] mb-4 leading-relaxed">
                Stone AIO publishes content automatically on schedule. Set it and forget it — your brand posts 24/7 with zero manual work.
              </p>
              <div className="text-xs font-bold text-[#4CC9F0] uppercase tracking-wide">
                Best for: Hands-off automation, high posting volume
              </div>
            </div>

            {/* Manual Mode Card */}
            <div 
              onClick={() => handleChange('postingMode', 'manual')}
              className={clsx(
                "p-6 rounded-lg border-2 cursor-pointer transition-all relative overflow-hidden",
                formData.postingMode === 'manual' 
                  ? "bg-[#D29922]/10 border-[#D29922]" 
                  : "bg-[#0D1117] border-[#30363D] hover:border-[#8B949E]"
              )}
            >
              <div className="flex items-center gap-3 mb-3">
                <User className={formData.postingMode === 'manual' ? "text-[#D29922]" : "text-[#8B949E]"} size={24} />
                <h3 className={clsx("text-lg font-bold", formData.postingMode === 'manual' ? "text-[#E6EDF3]" : "text-[#8B949E]")}>
                  Manual Mode
                </h3>
              </div>
              <p className="text-sm text-[#8B949E] mb-4 leading-relaxed">
                Stone AIO generates and schedules content, but holds every post before publishing. You review and approve each one.
              </p>
              <div className="text-xs font-bold text-[#D29922] uppercase tracking-wide">
                Best for: Quality control, sensitive topics
              </div>
            </div>
          </div>
          
          <p className="text-xs text-[#8B949E] mb-8">
            This is your global default. You can still override any individual post in the Content Queue.
          </p>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-[#E6EDF3]">Require Manual Review Before Scheduling</label>
              <button
                onClick={() => handleChange('requireReviewBeforeScheduling', !formData.requireReviewBeforeScheduling)}
                className={clsx(
                  "w-10 h-6 rounded-full relative transition-colors",
                  formData.requireReviewBeforeScheduling ? "bg-[#4CC9F0]" : "bg-[#30363D]"
                )}
              >
                <div className={clsx("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", formData.requireReviewBeforeScheduling ? "left-5" : "left-1")}></div>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-[#E6EDF3]">Auto-approve posts above quality score</label>
              <button
                onClick={() => handleChange('autoApproveAboveScore', !formData.autoApproveAboveScore)}
                className={clsx(
                  "w-10 h-6 rounded-full relative transition-colors",
                  formData.autoApproveAboveScore ? "bg-[#4CC9F0]" : "bg-[#30363D]"
                )}
              >
                <div className={clsx("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", formData.autoApproveAboveScore ? "left-5" : "left-1")}></div>
              </button>
            </div>

            {formData.autoApproveAboveScore && (
              <div>
                <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Auto-approve threshold (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.autoApproveThreshold || 75}
                  onChange={e => handleChange('autoApproveThreshold', parseInt(e.target.value))}
                  className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Content Guardrails</label>
              <textarea
                value={formData.contentGuardrails || ''}
                onChange={e => handleChange('contentGuardrails', e.target.value)}
                className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none h-24 resize-none"
                placeholder="Additional rules for all AI agents. e.g. — Never mention competitor names. Always include #StoneAIO. Keep tone aspirational."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Save Button */}
      <div className="fixed bottom-0 left-64 right-0 p-4 bg-[#0D1117]/80 backdrop-blur border-t border-[#30363D] z-30">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleSave}
            disabled={saving}
            className={clsx(
              "w-full py-3 rounded-lg font-bold text-lg transition-all flex items-center justify-center gap-2",
              saved 
                ? "bg-[#3FB950] text-white" 
                : "bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] shadow-[0_0_20px_rgba(76,201,240,0.3)]"
            )}
          >
            {saving ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
            ) : saved ? (
              <><Check size={24} /> Settings Saved</>
            ) : (
              <><Save size={24} /> Save Brand Settings</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
