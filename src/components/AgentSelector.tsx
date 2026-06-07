import React from "react";
import { 
  DollarSign, 
  Settings, 
  Cpu, 
  BarChart, 
  ShieldAlert, 
  Search,
  CheckCircle2,
  Lock,
  Compass
} from "lucide-react";
import { VBOSAgentInfo, VBOSAgentType } from "../types";

interface AgentSelectorProps {
  selectedAgent: VBOSAgentType;
  setSelectedAgent: (agent: VBOSAgentType) => void;
}

export const VBOS_AGENTS: VBOSAgentInfo[] = [
  {
    id: "General",
    title: "General Operator",
    role: "Cross-functional Strategy",
    badge: "SYSTEM CHIEF",
    confidence: 96,
    description: "Evaluates comprehensive unit economics, identifies administrative loops, and triggers structural scaling automation.",
    capabilities: ["Sovereign scaling roadmap", "Holistic cash-flow simulation", "Immediate cost trimming"],
    icon: "compass"
  },
  {
    id: "Sales",
    title: "Sales Agent",
    role: "Growth & Pricing Architect",
    badge: "REVENUE ACCELERATOR",
    confidence: 94,
    description: "Architects client acquisition flow, analyzes price tiers, optimizes conversion bottlenecks, and designs automated followups.",
    capabilities: ["Value tier price mapping", "Frictionless pipeline alerts", "Sales cycle compression"],
    icon: "dollar"
  },
  {
    id: "Operations",
    title: "Operations Agent",
    role: "Throughput Maximizer",
    badge: "CHOKEPOINT ESCAPE",
    confidence: 95,
    description: "Maps task handoffs, models manual communication costs, and establishes bulletproof Standard Operating Procedures (SOPs).",
    capabilities: ["Handoff latency evaluation", "Resource allocation planning", "SOP automated generation"],
    icon: "settings"
  },
  {
    id: "Automation",
    title: "Automation Agent",
    role: "Trigger & Hook Integrator",
    badge: "ZERO-LABOR CORE",
    confidence: 98,
    description: "Designs system webhooks, builds software integrations (Make, Zapier, APIs), and replaces human copy-paste errors with automated scripts.",
    capabilities: ["API connector design", "Scheduled batch runner logic", "Manual task sunsetting"],
    icon: "cpu"
  },
  {
    id: "Research",
    title: "Research Agent",
    role: "Market Intelligence",
    badge: "INTEL ANALYST",
    confidence: 89,
    description: "Benchmarks competitive unit dynamics, maps target customer SEO search-intent nodes, and delivers structural differentiation guides.",
    capabilities: ["Competitor margin auditing", "High-intent keyword parsing", "Category moat planning"],
    icon: "search"
  },
  {
    id: "Cybersecurity",
    title: "Cybersecurity Agent",
    role: "Risk & Protection Officer",
    badge: "FORTRESS MODE",
    confidence: 92,
    description: "Audits administrative file access networks, drafts phishing response plans, and reviews data privacy standards.",
    capabilities: ["Credential hygiene audit", "Regulatory compliance map", "API payload gatekeeping"],
    icon: "shield"
  },
  {
    id: "BusinessAnalyst",
    title: "Business Analyst",
    role: "Unit Economics Modeler",
    badge: "BALANCE SHEET OPTIMIZER",
    confidence: 95,
    description: "Performs granular margin audits, calculates customer lifetime value (LTV) projections, and designs cost-recovery targets.",
    capabilities: ["Margin sensitivity curves", "LTV/CAC runway evaluation", "Unused SaaS subscription trim"],
    icon: "chart"
  }
];

export default function AgentSelector({ selectedAgent, setSelectedAgent }: AgentSelectorProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "compass": return <Compass className="w-5 h-5 text-emerald-400" />;
      case "dollar": return <DollarSign className="w-5 h-5 text-emerald-400" />;
      case "settings": return <Settings className="w-5 h-5 text-emerald-400" />;
      case "cpu": return <Cpu className="w-5 h-5 text-emerald-400" />;
      case "search": return <Search className="w-5 h-5 text-emerald-400" />;
      case "shield": return <ShieldAlert className="w-5 h-5 text-emerald-400" />;
      case "chart": return <BarChart className="w-5 h-5 text-emerald-400" />;
      default: return <Compass className="w-5 h-5 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-4" id="agent-selector-container">
      <div>
        <h3 className="text-sm font-mono font-bold text-zinc-100 tracking-wider">SELECT INTEL MODULE</h3>
        <p className="text-xs text-zinc-500 font-mono">Assign a specialized operator focus node before executing analysis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {VBOS_AGENTS.map((agent) => {
          const isSelected = selectedAgent === agent.id;
          return (
            <div
              key={agent.id}
              onClick={() => setSelectedAgent(agent.id)}
              id={`agent-card-${agent.id}`}
              className={`cursor-pointer rounded-xl p-4 border transition-all relative flex flex-col justify-between ${
                isSelected 
                  ? "bg-zinc-900 border-emerald-500/80 shadow-[0_2px_15px_rgba(16,185,129,0.08)] text-zinc-150" 
                  : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/40"
              }`}
            >
              <div>
                {/* Meta Row */}
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg border ${
                    isSelected ? "bg-zinc-850 border-emerald-500/30" : "bg-zinc-900 border-zinc-800"
                  }`}>
                    {getIcon(agent.icon)}
                  </div>
                  <span className={`text-[8px] font-mono font-bold tracking-widest px-2 py-0.5 rounded ${
                    isSelected ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-zinc-900 text-zinc-500 border border-zinc-800"
                  }`}>
                    {agent.badge}
                  </span>
                </div>

                {/* Agent Title info */}
                <div className="mt-3">
                  <h4 className="text-sm font-bold text-zinc-100 tracking-tight">{agent.title}</h4>
                  <p className="text-[10px] font-mono text-zinc-500 mt-0.5">{agent.role}</p>
                </div>

                <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed font-sans min-h-[48px]">
                  {agent.description}
                </p>
              </div>

              {/* Capability Nodes */}
              <div className="mt-4 pt-3 border-t border-zinc-800/60">
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span>CONFIDENCE RATIO</span>
                  <span className="font-bold text-zinc-300">{agent.confidence}%</span>
                </div>
                
                <div className="mt-2 space-y-1">
                  {agent.capabilities.map((cap, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500">
                      <span className="w-1 h-1 bg-emerald-400 rounded-full" />
                      <span className="truncate">{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selection Halo Indicator */}
              {isSelected && (
                <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_8px_#34d399]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
