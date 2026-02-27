import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bot, 
  CalendarClock, 
  Library, 
  BarChart3, 
  Plug, 
  Settings, 
  ScrollText, 
  LogOut 
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import clsx from 'clsx';

const Sidebar = () => {
  const { user, logout, pipelineStatus, agentStatuses } = useAppContext();

  const isPipelineRunning = pipelineStatus === 'running';
  const hasError = pipelineStatus === 'error';
  
  // Determine status
  let statusColor = 'bg-[#3FB950]'; // Green
  let statusText = 'System Idle';
  let statusAnimation = '';

  if (isPipelineRunning) {
    statusColor = 'bg-[#4CC9F0]'; // Blue
    statusText = 'Pipeline Running...';
    statusAnimation = 'animate-pulse';
  } else if (hasError) {
    statusColor = 'bg-[#F85149]'; // Red
    statusText = 'Error';
  }

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/agents', icon: Bot, label: 'Agent Center' },
    { to: '/queue', icon: CalendarClock, label: 'Content Queue' },
    { to: '/library', icon: Library, label: 'Library' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/platforms', icon: Plug, label: 'Platforms' },
    { to: '/settings', icon: Settings, label: 'Brand Settings' },
    { to: '/logs', icon: ScrollText, label: 'System Logs' },
  ];

  return (
    <aside className="w-64 bg-[#0D1117] border-r border-[#30363D] flex flex-col h-screen fixed left-0 top-0 z-50">
      {/* Header */}
      <div className="p-6 border-b border-[#30363D]">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">🪨</span>
          <h1 className="text-xl font-bold text-[#E6EDF3]">Stone AIO</h1>
        </div>
        <p className="text-xs text-[#8B949E] mb-3">Your Brand. Always On.</p>
        
        <div className="flex items-center gap-2">
          <div className={clsx("w-2 h-2 rounded-full", statusColor, statusAnimation)}></div>
          <span className="text-xs text-[#8B949E]">{statusText}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-2",
                    isActive
                      ? "border-[#4CC9F0] bg-[#161B22] text-[#E6EDF3]"
                      : "border-transparent text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#161B22]/50"
                  )
                }
              >
                <item.icon size={18} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-[#30363D]">
        <div className="mb-4">
          <p className="text-xs text-[#8B949E] truncate">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-[#8B949E] hover:text-[#F85149] transition-colors w-full"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
