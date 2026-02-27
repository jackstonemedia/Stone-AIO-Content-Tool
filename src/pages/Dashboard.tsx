import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Send, CalendarCheck, Bot, Plug, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

const Dashboard = () => {
  const { brandSettings, agentStatuses, runPipeline, pipelineStatus } = useAppContext();
  const isAuto = brandSettings.postingMode === 'auto';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">Command Center</h1>
        <p className="text-[#8B949E]">Stone AIO is running. Your brand never sleeps.</p>
      </div>

      {/* Posting Mode Banner */}
      <div className={clsx(
        "border-l-4 p-4 rounded-r flex items-center justify-between",
        isAuto ? "bg-[#0d1f12] border-[#3FB950]" : "bg-[#1f1a0d] border-[#D29922]"
      )}>
        <div className="flex items-center gap-3">
          <span className={clsx(
            "px-2 py-0.5 rounded text-xs font-bold",
            isAuto ? "bg-[#3FB950]/20 text-[#3FB950]" : "bg-[#D29922]/20 text-[#D29922]"
          )}>
            {isAuto ? '● AUTO' : '⏸ MANUAL'}
          </span>
          <p className="text-sm text-[#E6EDF3]">
            {isAuto 
              ? "Auto-posting is ON — content will publish automatically on schedule."
              : "Manual mode is ON — all posts require your approval before publishing."
            }
          </p>
        </div>
        <Link to="/settings" className="text-sm text-[#4CC9F0] hover:underline">
          Change in Settings →
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Send} label="Posts Today" value="0" color="text-[#4CC9F0]" />
        <StatCard icon={CalendarCheck} label="This Week" value="0" color="text-[#7B2D8B]" />
        <StatCard icon={Bot} label="Active Agents" value={agentStatuses.filter(a => a.isActive).length.toString()} color="text-[#3FB950]" />
        <StatCard icon={Plug} label="Platforms" value="0" color="text-[#D29922]" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Agent Status Panel */}
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6">
          <h3 className="text-lg font-bold text-[#E6EDF3] mb-4 flex items-center gap-2">
            <Bot size={20} className="text-[#4CC9F0]" />
            Agent Status
          </h3>
          <div className="space-y-3">
            {agentStatuses.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between p-3 bg-[#0D1117] rounded border border-[#30363D]">
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "w-2.5 h-2.5 rounded-full",
                    agent.isActive ? "bg-[#3FB950] animate-pulse" : "bg-[#30363D]"
                  )}></div>
                  <span className="text-sm font-medium text-[#E6EDF3]">{agent.name}</span>
                </div>
                <span className={clsx(
                  "text-xs",
                  agent.isActive ? "text-[#3FB950]" : "text-[#8B949E]"
                )}>
                  {agent.isActive ? 'Active' : 'Paused'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Queue Panel */}
        <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6 flex flex-col">
          <h3 className="text-lg font-bold text-[#E6EDF3] mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-[#7B2D8B]" />
            Upcoming Queue
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-[#30363D] rounded bg-[#0D1117]/50">
            <Calendar size={48} className="text-[#30363D] mb-4" />
            <p className="text-[#8B949E]">No posts scheduled yet.</p>
            <p className="text-sm text-[#8B949E]">Run the pipeline to get started.</p>
          </div>
        </div>
      </div>

      {/* Run Pipeline Button */}
      <button
        onClick={runPipeline}
        disabled={pipelineStatus === 'running'}
        className={clsx(
          "w-full py-4 rounded-lg font-bold text-lg transition-all flex items-center justify-center gap-2",
          pipelineStatus === 'running'
            ? "bg-[#30363D] text-[#8B949E] cursor-not-allowed"
            : "bg-[#4CC9F0] hover:bg-[#3db5da] text-[#0D1117] shadow-[0_0_20px_rgba(76,201,240,0.3)]"
        )}
      >
        {pipelineStatus === 'running' ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#8B949E]"></div>
            Pipeline Running...
          </>
        ) : (
          <>
            🚀 Run Full Pipeline
          </>
        )}
      </button>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) => (
  <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-6 flex items-center justify-between">
    <div>
      <p className="text-[#8B949E] text-sm mb-1">{label}</p>
      <p className="text-2xl font-bold text-[#E6EDF3]">{value}</p>
    </div>
    <div className={clsx("p-3 rounded-lg bg-[#0D1117]", color)}>
      <Icon size={24} />
    </div>
  </div>
);

export default Dashboard;
