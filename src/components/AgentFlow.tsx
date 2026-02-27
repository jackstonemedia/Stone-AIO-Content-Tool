import React from 'react';
import { AgentStatus } from '../types';
import { TrendingUp, PenLine, ImageIcon, Hash, Clock, Send, BarChart2, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

const AgentFlow = ({ agents }: { agents: AgentStatus[] }) => {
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

  return (
    <div className="w-full overflow-x-auto pb-4 mb-8">
      <div className="flex items-center min-w-max gap-2">
        {agents.map((agent, index) => {
          const Icon = getIcon(agent.id);
          return (
            <React.Fragment key={agent.id}>
              <div className={clsx(
                "flex items-center gap-2 px-3 py-2 rounded-lg border transition-all",
                agent.isRunning
                  ? "bg-[#4CC9F0]/10 border-[#4CC9F0] text-[#4CC9F0] shadow-[0_0_15px_rgba(76,201,240,0.3)] animate-pulse"
                  : agent.isActive 
                    ? "bg-[#161B22] border-[#4CC9F0] text-[#E6EDF3] shadow-[0_0_10px_rgba(76,201,240,0.1)]" 
                    : "bg-[#0D1117] border-[#30363D] text-[#8B949E] opacity-60"
              )}>
                <div className={clsx(
                  "flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold",
                  agent.isRunning ? "bg-[#4CC9F0] text-[#0D1117]" : "bg-[#4CC9F0]/10 text-[#4CC9F0]"
                )}>
                  {index + 1}
                </div>
                <span className="text-sm font-medium whitespace-nowrap">{agent.name}</span>
              </div>
              
              {index < agents.length - 1 && (
                <ChevronRight size={16} className={clsx(
                  "transition-colors",
                  agent.isRunning ? "text-[#4CC9F0]" : "text-[#30363D]"
                )} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default AgentFlow;
