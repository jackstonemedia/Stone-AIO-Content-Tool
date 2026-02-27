import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import AgentFlow from '../components/AgentFlow';
import AgentCard from '../components/AgentCard';
import AgentConfigDrawer from '../components/AgentConfigDrawer';
import { AgentStatus } from '../types';

const Agents = () => {
  const { agentStatuses, setAllAgentsActive } = useAppContext();
  const [selectedAgent, setSelectedAgent] = useState<AgentStatus | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleConfigure = (agent: AgentStatus) => {
    setSelectedAgent(agent);
    setIsDrawerOpen(true);
  };

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-2">Agent Control Center</h1>
          <p className="text-[#8B949E]">Configure and control your 7 autonomous AI agents</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setAllAgentsActive(true)}
            className="px-4 py-2 border border-[#3FB950] text-[#3FB950] hover:bg-[#3FB950]/10 rounded font-medium transition-colors"
          >
            Activate All
          </button>
          <button
            onClick={() => setAllAgentsActive(false)}
            className="px-4 py-2 border border-[#8B949E] text-[#8B949E] hover:bg-[#8B949E]/10 rounded font-medium transition-colors"
          >
            Pause All
          </button>
        </div>
      </div>

      {/* Pipeline Flow */}
      <AgentFlow agents={agentStatuses} />

      {/* Agent Cards */}
      <div className="space-y-4">
        {agentStatuses.map((agent, index) => (
          <AgentCard 
            key={agent.id} 
            agent={agent} 
            index={index} 
            onConfigure={handleConfigure} 
          />
        ))}
      </div>

      {/* Config Drawer */}
      <AgentConfigDrawer 
        agent={selectedAgent} 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
      />
    </div>
  );
};

export default Agents;
