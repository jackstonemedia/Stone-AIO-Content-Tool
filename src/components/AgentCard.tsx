import React, { useState } from 'react';
import { AgentStatus, AgentId } from '../types';
import { TrendingUp, PenLine, ImageIcon, Hash, Clock, Send, BarChart2, ChevronDown, ChevronUp, Settings, Play, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import clsx from 'clsx';
import { formatDistanceToNow } from 'date-fns';

interface AgentCardProps {
  agent: AgentStatus;
  index: number;
  onConfigure: (agent: AgentStatus) => void;
}

const AgentCard = ({ agent, index, onConfigure }: AgentCardProps) => {
  const { toggleAgent, triggerAgentRun } = useAppContext();
  const [isExpanded, setIsExpanded] = useState(false);
  const [localIsRunning, setLocalIsRunning] = useState(false);
  const [runComplete, setRunComplete] = useState(false);

  const isRunning = localIsRunning || agent.isRunning;

  const getIcon = (id: string) => {
    switch (id) {
      case 'trend-scout': return TrendingUp;
      case 'content-writer': return PenLine;
      case 'visual-director': return ImageIcon;
      case 'caption-hashtag': return Hash;
      case 'scheduler': return Clock;
      case 'publisher': return Send;
      case 'analytics': return BarChart2;
      default: return TrendingUp;
    }
  };

  const Icon = getIcon(agent.id);

  const handleRun = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isRunning) return;
    
    setLocalIsRunning(true);
    await triggerAgentRun(agent.id);
    setLocalIsRunning(false);
    setRunComplete(true);
    setTimeout(() => setRunComplete(false), 3000);
  };

  return (
    <div className="bg-[#161B22] border border-[#30363D] rounded-lg overflow-hidden transition-all hover:border-[#4CC9F0]/50">
      {/* Header */}
      <div 
        className="p-6 flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-[#4CC9F0] text-[#0D1117] flex items-center justify-center font-bold">
            {index + 1}
          </div>
          <div className="p-2 bg-[#0D1117] rounded-lg border border-[#30363D]">
            <Icon size={24} className="text-[#E6EDF3]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#E6EDF3]">{agent.name}</h3>
            <p className="text-sm text-[#8B949E]">{agent.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className={clsx(
            "px-3 py-1 rounded-full text-xs font-medium border",
            agent.isActive 
              ? "bg-[#3FB950]/10 border-[#3FB950] text-[#3FB950]" 
              : "bg-[#30363D]/50 border-[#30363D] text-[#8B949E]"
          )}>
            {agent.isActive ? 'Active' : 'Paused'}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleAgent(agent.id);
            }}
            className={clsx(
              "w-12 h-6 rounded-full relative transition-colors",
              agent.isActive ? "bg-[#3FB950]" : "bg-[#30363D]"
            )}
          >
            <div className={clsx(
              "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
              agent.isActive ? "left-7" : "left-1"
            )}></div>
          </button>

          {isExpanded ? <ChevronUp size={20} className="text-[#8B949E]" /> : <ChevronDown size={20} className="text-[#8B949E]" />}
        </div>
      </div>

      {/* Body */}
      {isExpanded && (
        <div className="px-6 pb-6 pt-0 border-t border-[#30363D] bg-[#0D1117]/30">
          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center gap-4">
              <button
                onClick={handleRun}
                disabled={isRunning || runComplete}
                className={clsx(
                  "px-4 py-2 rounded border font-medium flex items-center gap-2 transition-all",
                  runComplete 
                    ? "border-[#3FB950] text-[#3FB950] bg-[#3FB950]/10" 
                    : "border-[#30363D] text-[#E6EDF3] hover:bg-[#30363D]"
                )}
              >
                {isRunning ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : runComplete ? (
                  <Check size={16} />
                ) : (
                  <Play size={16} />
                )}
                {isRunning ? 'Running...' : runComplete ? 'Complete' : 'Run Now'}
              </button>
              
              <span className="text-sm text-[#8B949E]">
                Last Run: {agent.lastRun ? formatDistanceToNow(new Date(agent.lastRun), { addSuffix: true }) : 'Never'}
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onConfigure(agent);
              }}
              className="px-4 py-2 bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] font-bold rounded flex items-center gap-2 transition-colors"
            >
              <Settings size={16} />
              Configure
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentCard;
