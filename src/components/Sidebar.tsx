import React from "react";
import { 
  Bot, 
  Activity, 
  LayoutDashboard, 
  CheckSquare, 
  Zap, 
  HelpCircle, 
  CircleUser,
  Sliders,
  Database
} from "lucide-react";
import { VBOSAgentType } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeAgent: VBOSAgentType;
  analyzed: boolean;
  systemStatus: "idle" | "running" | "ready";
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  activeAgent,
  analyzed,
  systemStatus 
}: SidebarProps) {
  const tabs = [
    { id: "brief", label: "Briefing Desk", icon: Sliders, disabled: false },
    { id: "overview", label: "Operational Overview", icon: LayoutDashboard, disabled: !analyzed },
    { id: "timeline", label: "Execution Board", icon: CheckSquare, disabled: !analyzed },
    { id: "assumptions", label: "Assumption Challenger", icon: HelpCircle, disabled: !analyzed },
    { id: "assistant", label: "Voice AI Terminal", icon: Bot, disabled: false },
    { id: "workspace", label: "Google Workspace Sync", icon: Database, disabled: false },
  ];

  const getStatusColor = () => {
    switch (systemStatus) {
      case "idle": return "bg-zinc-500 animate-pulse";
      case "running": return "bg-amber-500 animate-ping";
      case "ready": return "bg-emerald-500 shadow-[0_0_8px_#10b981]";
    }
  };

  return (
    <div className="w-64 border-r border-zinc-800 bg-zinc-950 flex flex-col justify-between h-full select-none" id="vbos-sidebar">
      {/* Top Brand / Meta Header */}
      <div className="p-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider text-zinc-100 font-mono">VBOS</h1>
            <p className="text-[10px] text-zinc-500 font-mono">VELOREX OPERATING OS</p>
          </div>
        </div>

        {/* System Diagnostics Panel */}
        <div className="mt-5 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-400">CORE STATUS</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
              <span className="text-[9px] font-mono font-bold text-zinc-300 uppercase">
                {systemStatus === "idle" ? "Standby" : systemStatus === "running" ? "Processing" : "Optimized"}
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-zinc-800/60 grid grid-cols-2 gap-1.5 text-[9px] font-mono text-zinc-500">
            <div>
              <span className="block text-zinc-600">AGENT TYPE</span>
              <span className="text-zinc-300 font-bold max-w-full truncate block">{activeAgent}</span>
            </div>
            <div>
              <span className="block text-zinc-600">PERSISTENCE</span>
              <span className="text-zinc-300 font-medium">Session-Local</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="px-3 flex-1 py-4 space-y-1">
        <span className="px-3 text-[9px] font-mono font-bold tracking-widest text-zinc-600 block mb-2 uppercase">Command Modules</span>
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              disabled={tab.disabled}
              id={`tab-btn-${tab.id}`}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                tab.disabled 
                  ? "opacity-30 cursor-not-allowed text-zinc-600" 
                  : isActive
                    ? "bg-zinc-850 border border-zinc-750 text-emerald-400 shadow-[0_1px_10px_rgba(16,185,129,0.05)]" 
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <IconComponent className={`w-4 h-4 ${isActive ? "text-emerald-400 animate-pulse" : "text-zinc-500"}`} />
              <span className="font-mono tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Meta Credits */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950 text-center">
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-600 font-mono">
          <Activity className="w-3.5 h-3.5 text-zinc-700 animate-pulse" />
          <span>v2.10.6-Beta</span>
        </div>
      </div>
    </div>
  );
}
