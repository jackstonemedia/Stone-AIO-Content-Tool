import React, { useState } from 'react';
import { Info, Eye, EyeOff, Check, X, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';
import PlatformIcon from '../components/PlatformIcon';
import clsx from 'clsx';

const Platforms = () => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [connectModalOpen, setConnectModalOpen] = useState<string | null>(null);

  const platforms = [
    { name: 'Instagram', desc: 'Photos, Reels, Stories, Carousels', color: 'border-l-[#E1306C]', connected: false },
    { name: 'TikTok', desc: 'Short-form Videos, Photo Mode', color: 'border-l-[#00f2ea]', connected: false },
    { name: 'X / Twitter', desc: 'Text Posts, Images, Videos, Threads', color: 'border-l-[#1DA1F2]', connected: false },
    { name: 'Facebook', desc: 'Posts, Reels, Stories, Videos', color: 'border-l-[#1877F2]', connected: false },
    { name: 'LinkedIn', desc: 'Text, Articles, Images, PDF Carousels', color: 'border-l-[#0A66C2]', connected: false },
    { name: 'YouTube', desc: 'Shorts, Long-form Videos', color: 'border-l-[#FF0000]', connected: false },
    { name: 'Pinterest', desc: 'Pins, Idea Pins', color: 'border-l-[#BD081C]', connected: false },
    { name: 'Threads', desc: 'Text, Images, Videos', color: 'border-l-[#000000]', connected: false },
    { name: 'Reddit', desc: 'Text, Images, Links, Videos', color: 'border-l-[#FF4500]', connected: false },
    { name: 'Bluesky', desc: 'Text, Images', color: 'border-l-[#0560FF]', connected: false },
    { name: 'Telegram', desc: 'Messages, Images, Files', color: 'border-l-[#26A5E4]', connected: false },
    { name: 'Snapchat', desc: 'Spotlight, Stories', color: 'border-l-[#FFFC00]', connected: false },
    { name: 'Google Business', desc: 'Updates, Offers, Events', color: 'border-l-[#4285F4]', connected: false },
  ];

  const handleVerify = () => {
    setVerifying(true);
    setError('');
    setVerified(false);
    
    // Simulate API check
    setTimeout(() => {
      setVerifying(false);
      if (apiKey.length > 10) {
        setVerified(true);
      } else {
        setError('Invalid key — check your Late dashboard and try again');
      }
    }, 1500);
  };

  return (
    <div className="pb-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">Platform Connections</h1>
        <p className="text-[#8B949E]">Connect your social accounts to enable auto-posting via Late API</p>
      </div>

      {/* Info Banner */}
      <div className="bg-[#0d1f2e] border-l-4 border-[#4CC9F0] p-4 rounded-r mb-8 flex items-start gap-3">
        <Info className="text-[#4CC9F0] mt-0.5 flex-shrink-0" size={20} />
        <div>
          <p className="text-[#E6EDF3] text-sm mb-1">
            Stone AIO uses Late (getlate.dev) to publish to your social accounts. Late is an officially supported API partner — your passwords are never shared with Stone AIO.
          </p>
          <a 
            href="https://getlate.dev" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[#4CC9F0] text-sm hover:underline flex items-center gap-1"
          >
            What is Late? <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* API Key Section */}
      <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6 mb-8">
        <label className="block text-sm font-medium text-[#E6EDF3] mb-2">Late API Key</label>
        <div className="flex gap-4 items-start">
          <div className="flex-1 relative">
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] rounded px-3 py-2 text-[#E6EDF3] focus:border-[#4CC9F0] outline-none pr-10"
              placeholder="late_sk_..."
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-2.5 text-[#8B949E] hover:text-[#E6EDF3]"
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <button
            onClick={handleVerify}
            disabled={verifying || !apiKey}
            className={clsx(
              "px-6 py-2 rounded font-bold transition-all flex items-center gap-2 min-w-[160px] justify-center",
              verified 
                ? "bg-[#3FB950]/10 text-[#3FB950] border border-[#3FB950]" 
                : "bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117]"
            )}
          >
            {verifying ? (
              <RefreshCw className="animate-spin" size={18} />
            ) : verified ? (
              <><Check size={18} /> Key Verified</>
            ) : (
              "Save & Verify Key"
            )}
          </button>
        </div>
        
        {verified && <p className="text-[#3FB950] text-sm mt-2 flex items-center gap-1"><Check size={14} /> Key verified ✓ — 13 platforms available</p>}
        {error && <p className="text-[#F85149] text-sm mt-2 flex items-center gap-1"><X size={14} /> {error}</p>}
        
        <p className="text-xs text-[#8B949E] mt-2">
          Get your API key from <a href="#" className="text-[#4CC9F0] hover:underline">getlate.dev → Settings → API Key</a>
        </p>
      </div>

      {/* Platform Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {platforms.map(platform => (
          <div key={platform.name} className={clsx("bg-[#161B22] border border-[#30363D] rounded-lg p-6 border-l-4", platform.color)}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#E6EDF3] flex items-center gap-2">
                  <PlatformIcon platform={platform.name} />
                  {platform.name}
                </h3>
                <p className="text-sm text-[#8B949E] mt-1">{platform.desc}</p>
              </div>
              {platform.connected ? (
                <span className="bg-[#3FB950]/10 text-[#3FB950] border border-[#3FB950]/20 px-2 py-1 rounded text-xs font-bold">
                  Connected
                </span>
              ) : (
                <span className="bg-[#30363D]/50 text-[#8B949E] border border-[#30363D] px-2 py-1 rounded text-xs font-bold">
                  Not Connected
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {platform.connected ? (
                <>
                  <button className="px-4 py-2 border border-[#F85149] text-[#F85149] hover:bg-[#F85149]/10 rounded text-sm font-medium transition-colors">
                    Disconnect
                  </button>
                  <button className="px-4 py-2 border border-[#30363D] text-[#E6EDF3] hover:bg-[#30363D] rounded text-sm font-medium transition-colors">
                    Test
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setConnectModalOpen(platform.name)}
                  className="px-4 py-2 bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] rounded text-sm font-bold transition-colors"
                >
                  Connect
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Section */}
      <div className="border-t border-[#30363D] pt-8">
        <div className="flex items-center justify-between mb-6">
          <button className="px-4 py-2 border border-[#30363D] text-[#E6EDF3] hover:bg-[#30363D] rounded font-medium transition-colors">
            Test All Connections
          </button>
        </div>

        <div className="bg-[#161B22] border border-[#30363D] rounded-lg overflow-hidden">
          <div className="p-4 border-b border-[#30363D] bg-[#0D1117]">
            <h3 className="font-bold text-[#E6EDF3] text-sm">Last Successful Post Log</h3>
          </div>
          <div className="p-8 text-center text-[#8B949E] text-sm">
            No posts logged yet.
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {connectModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#161B22] border border-[#30363D] rounded-lg w-full max-w-md p-8 text-center shadow-2xl">
            <div className="w-16 h-16 bg-[#0D1117] rounded-full flex items-center justify-center mx-auto mb-6 border border-[#30363D]">
              <PlatformIcon platform={connectModalOpen} size={32} className="text-[#E6EDF3]" />
            </div>
            
            <h2 className="text-xl font-bold text-[#E6EDF3] mb-2">Connect {connectModalOpen}</h2>
            <p className="text-[#8B949E] mb-8">
              You'll authorize via Late's secure OAuth flow. {connectModalOpen}'s official API is used — Stone AIO never receives your password.
            </p>

            <button className="w-full bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] font-bold py-3 px-4 rounded transition-colors mb-4 flex items-center justify-center gap-2">
              Continue to Late <ExternalLink size={16} />
            </button>
            
            <button 
              onClick={() => setConnectModalOpen(null)}
              className="text-[#8B949E] hover:text-[#E6EDF3] text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Platforms;
