import React from 'react';
import {
  LayoutDashboard,
  AlertOctagon,
  Bot,
  Boxes,
  Truck,
  Building2,
  Radio,
  Map as MapIcon,
  BarChart3,
  Settings,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export type NavigationTab =
  | 'dashboard'
  | 'incidents'
  | 'agents'
  | 'resources'
  | 'rescue'
  | 'shelters'
  | 'alerts'
  | 'map'
  | 'reports'
  | 'settings';

interface SidebarProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  criticalIncidentsCount: number;
  pendingDecisionsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  criticalIncidentsCount,
  pendingDecisionsCount,
}) => {
  const navItems: {
    id: NavigationTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeColor?: string;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'incidents',
      label: 'Live Incidents',
      icon: <AlertOctagon className="w-4 h-4" />,
      badge: criticalIncidentsCount,
      badgeColor: 'bg-rose-500 text-white',
    },
    { id: 'agents', label: 'AI Agents', icon: <Bot className="w-4 h-4" /> },
    {
      id: 'resources',
      label: 'Resource Allocation',
      icon: <Boxes className="w-4 h-4" />,
      badge: pendingDecisionsCount,
      badgeColor: 'bg-amber-500 text-slate-950 font-bold',
    },
    { id: 'rescue', label: 'Rescue Coordination', icon: <Truck className="w-4 h-4" /> },
    { id: 'shelters', label: 'Shelters & Hospitals', icon: <Building2 className="w-4 h-4" /> },
    { id: 'alerts', label: 'Alerts', icon: <Radio className="w-4 h-4" /> },
    { id: 'map', label: 'Disaster Map', icon: <MapIcon className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-slate-900/90 border-r border-slate-800 flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      {/* Navigation Links */}
      <div className="p-3 space-y-1 flex-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
          Operations Center Modules
        </div>

        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      item.badgeColor || 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-blue-200" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Operational Badge Bottom */}
      <div className="p-3 border-t border-slate-800/90 bg-slate-950/60 m-2 rounded-xl text-xs space-y-2">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-[11px]">
          <ShieldCheck className="w-4 h-4" />
          <span>ReliefVerse Guard Active</span>
        </div>
        <div className="text-[10px] text-slate-400 leading-tight">
          Human verification active for all medical re-routing & heavy asset dispatch.
        </div>
      </div>
    </aside>
  );
};
