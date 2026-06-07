import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Coins, 
  Clock, 
  Percent, 
  Trash2, 
  Play, 
  CheckCircle2, 
  ShieldAlert, 
  Sparkles, 
  AlertTriangle, 
  Lightbulb, 
  Workflow, 
  ArrowRight,
  Target,
  ArrowUpRight,
  Layers,
  Sparkle
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar
} from "recharts";
import { CompanyProfile, VBOSAnalysis, VBOSAgentType } from "./types";
import Sidebar from "./components/Sidebar";
import AgentSelector from "./components/AgentSelector";
import BusinessBriefForm from "./components/BusinessBriefForm";
import VBOSTerminal from "./components/VBOSTerminal";
import WorkspaceSync from "./components/WorkspaceSync";

// Heuristic assumption challenges if users write a custom one or browse catalog
const PRESET_CHALLENGES = [
  {
    category: "Hiring & Headcount",
    assumption: "We are overwhelmed; we need to hire 2 new operations managers.",
    realityCheck: "Adding people to un-optimized custom workflows increases coordination communication channels exponentially, creating training bottlenecks.",
    firstPrinciplesPivot: "Unpack the workflow. Document 3 micro-SOPs, hook up Make.com webhook routing, and use single-source-of-truth tables. One optimized current FTE will suddenly cover 3x volume easily."
  },
  {
    category: "Acquisition & Marketing",
    assumption: "We just need more leads to double our marketing agency revenue.",
    realityCheck: "If your close rate is 15% and fulfillment is entirely manual, doubling leads simply crashes team capacity, destroys delivery quality, and spikes attrition.",
    firstPrinciplesPivot: "Optimize lead qualifying through auto-filtering application quizzes. Introduce a medium-tier asynchronous onboarding standard. Maximize the current 15% funnel yield rather than flooding the intake with low-intent drag."
  },
  {
    category: "Software & Technology",
    assumption: "We must construct a custom proprietary software app first to start scaling.",
    realityCheck: "Custom code takes 6 months to construct, costs $40k+, and requires high maintenance. This paralyzes immediate execution.",
    firstPrinciplesPivot: "Utilize visual workflow engines (Airtable + Make + Zapier) as a lean, flexible relational core. Build, test, and adapt the prototype in 48 hours for under $100 before committing capital to engineering."
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("brief");
  const [selectedAgent, setSelectedAgent] = useState<VBOSAgentType>("General");
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [analysis, setAnalysis] = useState<VBOSAnalysis | null>(null);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [systemStatus, setSystemStatus] = useState<"idle" | "running" | "ready">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Simulation Sliders States (allows high interactiveness)
  const [automationEfficiencyFactor, setAutomationEfficiencyFactor] = useState<number>(100);
  const [sopAdherenceRate, setSopAdherenceRate] = useState<number>(100);

  // Execution Board state for checked off roadmap tasks to calculate live reclaimed progress
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  // Brainstorm challenger input
  const [customAssumption, setCustomAssumption] = useState<string>("");
  const [brainstormPivots, setBrainstormPivots] = useState<Array<{
    category: string;
    assumption: string;
    realityCheck: string;
    firstPrinciplesPivot: string;
  }>>(PRESET_CHALLENGES);

  // Form Submission
  const handleDeployAnalysis = async (profile: CompanyProfile) => {
    setIsLoading(true);
    setSystemStatus("running");
    setErrorMessage(null);
    setCompanyProfile(profile);

    try {
      const response = await fetch("/api/vbos/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profile,
          agentType: selectedAgent
        }),
      });

      if (!response.ok) {
        throw new Error(`VBOS Engine response failure: Code ${response.status}`);
      }

      const payload = await response.json();
      if (payload.success && payload.data) {
        setAnalysis(payload.data);
        setActiveTab("overview");
        setSystemStatus("ready");
        // Reset completed tasks state
        setCompletedTasks({});
      } else {
        throw new Error(payload.errorMessage || "Unknown error parsing company brief telemetry.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Engine failure bootloading optimization calculations.");
      setSystemStatus("idle");
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle checklist tasks
  const handleToggleTask = (taskKey: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [taskKey]: !prev[taskKey]
    }));
  };

  // Custom First-Principles challenger brainstormer
  const handleSendCustomAssumption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAssumption.trim()) return;

    // Build custom challenge using classic first-principles patterns
    const words = customAssumption.toLowerCase();
    let category = "Operational Strategy";
    let realityCheck = "Scaling with manual labor elements before optimizing workflow causes compound bottlenecks.";
    let pivot = "Identify the high-volume components of the work, convert structural data to a central spreadsheet database, and link standard integrations via automated triggers.";

    if (words.includes("marketing") || words.includes("sales") || words.includes("leads") || words.includes("traffic")) {
      category = "Growth Acquisition";
      realityCheck = "Believing sales volume fixes broken margins is a classic trap. Buying traffic before streamlining your conversion funnel spikes acquisition costs (CAC) while leaving profitability unchanged.";
      pivot = "Analyze core drag points in the pipeline. Streamline lead vetting with qualification scorecards before allocating high-touch human communication resources.";
    } else if (words.includes("hire") || words.includes("people") || words.includes("employees") || words.includes("team")) {
      category = "Resource Allocations";
      realityCheck = "Hiring additional administrators simply distributes manual coordination mistakes. Staff overhead increases permanent liability costs.";
      pivot = "Map task actions on an index card. Standardize tracking inputs, construct relational Airtable models to coordinate variables, and automate triggers before funding headcount.";
    } else if (words.includes("price") || words.includes("cheap") || words.includes("cost") || words.includes("expensive")) {
      category = "Unit Economics";
      realityCheck = "Competing solely on low service pricing forces you to take high-maintenance client volumes to meet overhead requirements. This compromises fulfillment quality.";
      pivot = "De-couple custom deliverability. Packaging solutions into distinct value tiers protects specialist attention and empowers automated entry options.";
    } else if (words.includes("software") || words.includes("code") || words.includes("app")) {
      category = "Technology Integration";
      realityCheck = "Sourcing developers to write custom server solutions early locks down operating capital and limits layout flexibility during iteration loops.";
      pivot = "Tie together established APIs and workflow routers (Make + Google Forms). This validates the target sequence inside 48 hours for under $100.";
    }

    const newChallenge = {
      category,
      assumption: customAssumption,
      realityCheck,
      firstPrinciplesPivot: pivot
    };

    setBrainstormPivots(prev => [newChallenge, ...prev]);
    setCustomAssumption("");
  };

  // Recalculates simulated outputs based on fine-tuning sliders (simulation interactive engine)
  const getSimulatedMetrics = () => {
    if (!analysis) return [];
    
    const effMultiplier = automationEfficiencyFactor / 100;
    const sopMultiplier = sopAdherenceRate / 100;
    
    return analysis.simulationMetrics.map(item => {
      if (item.month === "Month 1") return item; // baseline sits at Month 1
      
      const revDelta = item.revenueProjected - item.revenueBaseline;
      const costDelta = item.costsBaseline - item.costsProjected;
      const prodDelta = item.productivityProjected - item.productivityBaseline;

      return {
        ...item,
        // Project revenue modified by SOP execution and automation efficiency
        revenueProjected: Math.round(item.revenueBaseline + (revDelta * (0.4 * effMultiplier + 0.6 * sopMultiplier))),
        costsProjected: Math.round(item.costsBaseline - (costDelta * (0.8 * effMultiplier + 0.2 * sopMultiplier))),
        productivityProjected: Math.round(item.productivityBaseline + (prodDelta * (0.5 * effMultiplier + 0.5 * sopMultiplier)))
      };
    });
  };

  // Dynamic values calculation for summary cards
  const simulatedSimValues = getSimulatedMetrics();
  const latestSimMonth = simulatedSimValues[simulatedSimValues.length - 1];

  const getSimulatedTimeSaved = () => {
    if (!analysis) return 0;
    return Math.round(analysis.expectedImpact.timeSavedWeeklyHours * (0.7 * (automationEfficiencyFactor/100) + 0.3 * (sopAdherenceRate/100)));
  };

  const getSimulatedCostSaved = () => {
    if (!analysis || !latestSimMonth) return 0;
    return Math.round(latestSimMonth.costsBaseline - latestSimMonth.costsProjected);
  };

  const getSimulatedRevenueUplift = () => {
    if (!analysis || !latestSimMonth) return 0;
    return Math.round(latestSimMonth.revenueProjected - latestSimMonth.revenueBaseline);
  };

  const getSimulatedMarginImprovement = () => {
    if (!analysis || !latestSimMonth) return 0;
    const baselineMargin = ((latestSimMonth.revenueBaseline - latestSimMonth.costsBaseline) / latestSimMonth.revenueBaseline) * 100;
    const projectedMargin = ((latestSimMonth.revenueProjected - latestSimMonth.costsProjected) / latestSimMonth.revenueProjected) * 100;
    return parseFloat((projectedMargin - baselineMargin).toFixed(1));
  };

  // Calculated stats based on Execution roadmap completion checklist progress
  const totalRoadmapTasksCount = analysis 
    ? (analysis.implementationPlan.hours24.length + 
       analysis.implementationPlan.days7.length + 
       analysis.implementationPlan.days30.length + 
       analysis.implementationPlan.days90.length)
    : 0;

  const completedRoadmapTasksCount = Object.values(completedTasks).filter(Boolean).length;
  const roadmapCompletionPercent = totalRoadmapTasksCount > 0 
    ? Math.round((completedRoadmapTasksCount / totalRoadmapTasksCount) * 100)
    : 0;

  // Render main section
  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden" id="vbos-app-container">
      
      {/* Dynamic Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        activeAgent={selectedAgent} 
        analyzed={!!analysis}
        systemStatus={systemStatus}
      />

      {/* Primary Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950">
        
        {/* Top Header System Bar */}
        <header className="h-16 border-b border-zinc-900 px-6 flex items-center justify-between bg-zinc-950 shrink-0" id="vbos-system-header">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-1 rounded">
              NODE_ACTIVE: {selectedAgent.toUpperCase()}
            </span>
            <div className="h-4 w-[1px] bg-zinc-850" />
            {companyProfile ? (
              <span className="text-xs font-mono text-zinc-400 font-semibold truncate max-w-[200px]">
                PROFILE: <span className="text-emerald-400">{companyProfile.name}</span>
              </span>
            ) : (
              <span className="text-xs font-mono text-zinc-500">AWAITING COMPANY MISSION INPUT DATA</span>
            )}
          </div>

          <div className="flex items-center gap-4">
            {analysis && (
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-500">RELAID ESTIMATES:</span>
                <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/15">
                  +{getSimulatedMarginImprovement()}% Net Margin Shift
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono text-zinc-400 tracking-wider">LIVE DATA ENGAGED</span>
            </div>
          </div>
        </header>

        {/* Workspace Display Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Global Error Banner */}
          {errorMessage && (
            <div className="bg-rose-950/40 border border-rose-800/80 rounded-xl p-4 flex gap-3 text-zinc-200 text-xs items-start animate-fade-in" id="error-banner">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-mono font-bold text-rose-300">TELEMETRY COMPILATION FAILED</p>
                <p className="mt-1 text-zinc-400 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Tab Content A: COMMAND BRIEF & FORM DISPATCHER */}
          {activeTab === "brief" && (
            <div className="space-y-6 animate-fade-in" id="brief-panel">
              
              {/* Introduction Banner */}
              <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-xl p-6 relative overflow-hidden">
                <div className="max-w-2xl">
                  <span className="px-2 py-0.5 text-[9px] font-mono font-extrabold tracking-widest text-[#10b981] bg-emerald-500/10 border border-emerald-500/25 rounded uppercase">
                    Core Intelligence Interface
                  </span>
                  <h1 className="text-xl md:text-2xl font-bold font-mono tracking-tight text-zinc-100 mt-2.5">
                    VELOREX BUSINESS OPERATING SYSTEM
                  </h1>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed font-sans">
                    A first-principles, high-yield diagnostic engine. We do not write summaries to agree with current practices. We scrutinize bottleneck layouts, identify tedious coordination loops, target visual automation potentials, and construct a realistic scaling sequence.
                  </p>
                </div>
                <div className="absolute right-6 top-6 opacity-5 hidden lg:block">
                  <Workflow className="w-36 h-36" />
                </div>
              </div>

              {/* Step 1: Agent Selection Module */}
              <AgentSelector selectedAgent={selectedAgent} setSelectedAgent={setSelectedAgent} />

              {/* Step 2: Form Brief */}
              <BusinessBriefForm 
                onSubmit={handleDeployAnalysis} 
                isLoading={isLoading} 
                selectedAgent={selectedAgent} 
              />
            </div>
          )}

          {/* Tab Content B: OPERATIONAL MAIN OVERVIEW */}
          {activeTab === "overview" && analysis && (
            <div className="space-y-6 animate-fade-in" id="overview-panel">
              
              {/* Profile Overview Header Card */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                      {selectedAgent.toUpperCase()} DRIVER DEPLOYED
                    </span>
                    {analysis.isDemo && (
                      <span className="text-[9px] font-mono bg-zinc-900 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                        API-SIMULATED
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold font-mono tracking-tight text-zinc-100 mt-1">
                    {companyProfile?.name || "Target Enterprise"} Operational Core Mapping
                  </h2>
                </div>
                <button
                  onClick={() => setActiveTab("brief")}
                  className="px-3 py-1.5 self-start md:self-auto bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-zinc-100 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Re-enter Briefing Telemetry
                </button>
              </div>

              {/* First Principles Core Statement Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Objective */}
                <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl col-span-1 lg:col-span-2 relative overflow-hidden">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                    <Target className="w-4 h-4" /> First-Principles Mission Objective
                  </div>
                  <p className="mt-3 text-sm font-semibold text-zinc-100 leading-relaxed font-sans">
                    {analysis.objective}
                  </p>
                  <div className="absolute right-2 bottom-2 text-zinc-900 font-mono text-5xl select-none font-bold">01</div>
                </div>

                {/* Core Problem Friction Frame */}
                <div className="bg-zinc-950 border border-amber-900/40 bg-gradient-to-b from-zinc-950 to-amber-950/10 p-5 rounded-xl relative">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-amber-500 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" /> Core Friction Roadblock
                  </div>
                  <p className="mt-3 text-xs text-zinc-300 font-medium leading-relaxed font-sans">
                    {analysis.realityCheck.coreProblem}
                  </p>
                  <div className="mt-3 py-1.5 px-2 bg-amber-500/5 rounded border border-amber-500/10 text-[10px] font-mono text-amber-400">
                    REALITY CHECK STATUS: CRITICAL FLUIDITY CHOKEPOINT
                  </div>
                </div>
              </div>

              {/* Interactive Tuner Sliders */}
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-zinc-800/80 pb-3 mb-4">
                  <div>
                    <h4 className="text-xs font-bold font-mono tracking-wider text-zinc-200">INTERACTIVE OUTCOME SIMULATOR</h4>
                    <p className="text-[10px] text-zinc-500 font-mono">Modulate operational discipline parameters to live-recalculate projected economic trajectories</p>
                  </div>
                  <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded self-start font-semibold uppercase">
                    Dynamic Modeller
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Slider 1: Automation Effectiveness */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-zinc-300 font-semibold flex items-center gap-1.5">
                        <Workflow className="w-3.5 h-3.5 text-emerald-400" /> Automation Precision Efficiency
                      </span>
                      <span className="text-emerald-400 font-bold">{automationEfficiencyFactor}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="150"
                      step="5"
                      value={automationEfficiencyFactor}
                      onChange={(e) => setAutomationEfficiencyFactor(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 bg-zinc-900 rounded-lg appearance-auto h-1.5 cursor-pointer"
                    />
                    <p className="text-[9px] font-mono text-zinc-650">Configures tool capability calibration, API robust error handling coverage, and synchronization accuracy rate.</p>
                  </div>

                  {/* Slider 2: SOP Adherence Rate */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-zinc-300 font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Administrative SOP Adherence
                      </span>
                      <span className="text-emerald-400 font-bold">{sopAdherenceRate}%</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      step="5"
                      value={sopAdherenceRate}
                      onChange={(e) => setSopAdherenceRate(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 bg-zinc-900 rounded-lg appearance-auto h-1.5 cursor-pointer"
                    />
                    <p className="text-[9px] font-mono text-zinc-650">Configures execution discipline constraints, handbook training quality, and management exception review protocols.</p>
                  </div>
                </div>
              </div>

              {/* Simulated Impact KPI Board */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Time Saved Weekly */}
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-4 relative overflow-hidden">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Weekly Time Reclaimed</span>
                    <span className="text-xl font-bold text-zinc-100 font-mono tracking-tight">
                      {getSimulatedTimeSaved()} Hours
                    </span>
                    <span className="block text-[9px] text-zinc-400 font-mono">
                      ≈ {getSimulatedTimeSaved() * 52} hours / year saved
                    </span>
                  </div>
                </div>

                {/* Capital Retained */}
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-4 relative overflow-hidden">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Direct Monthly Cost saved</span>
                    <span className="text-xl font-bold text-zinc-100 font-mono tracking-tight">
                      ${getSimulatedCostSaved().toLocaleString()}
                    </span>
                    <span className="block text-[9px] text-zinc-400 font-mono">
                      ≈ ${ (getSimulatedCostSaved() * 12).toLocaleString() } / year retained
                    </span>
                  </div>
                </div>

                {/* Expansion Potential */}
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-4 relative overflow-hidden">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Monthly Revenue Target Uplift</span>
                    <span className="text-xl font-bold text-emerald-400 font-mono tracking-tight">
                      +${getSimulatedRevenueUplift().toLocaleString()}
                    </span>
                    <span className="block text-[9px] text-zinc-400 font-mono">
                      At optimum optimization capacity
                    </span>
                  </div>
                </div>

                {/* Net Margin Shift */}
                <div className="bg-zinc-950 border border-zinc-700/80 p-4 bg-gradient-to-tr from-zinc-950 to-emerald-950/20 rounded-xl flex items-center gap-4 relative overflow-hidden">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
                    <Percent className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Net Operating Margin Shift</span>
                    <span className="text-xl font-bold text-emerald-400 font-mono tracking-tight">
                      +{getSimulatedMarginImprovement()}%
                    </span>
                    <span className="block text-[9px] text-zinc-300 font-mono">
                      Efficiency boost metric
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Forecast charts panel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Chart 1: Revenue vs Cost Projections */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 col-span-1 lg:col-span-2 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <h3 className="text-xs font-mono font-bold text-zinc-100 tracking-wider uppercase">VIRTUAL ECONOMIC MODELING (CONSOLIDATED PATHWAYS)</h3>
                      <p className="text-[10px] text-zinc-500 font-mono">4-Month projection curves comparing unoptimized baseline drift tracking to automated execution metrics</p>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-1 px-1 bg-emerald-400 rounded-full inline-block" />
                        <span className="text-zinc-400">Projected Value</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-1 px-1 bg-zinc-650 rounded-full inline-block" />
                        <span className="text-zinc-650">Baseline Drift</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-64 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={simulatedSimValues}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorRevSim" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorCostSim" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#1c1c1f" strokeDasharray="3 3" vertical={false} />
                        <XAxis 
                          dataKey="month" 
                          stroke="#52525b" 
                          fontSize={10} 
                          fontFamily="monospace"
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis 
                          stroke="#52525b" 
                          fontSize={10} 
                          fontFamily="monospace"
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip
                          contentStyle={{ 
                            backgroundColor: "#09090b", 
                            borderColor: "#27272a", 
                            fontSize: "11px", 
                            borderRadius: "8px", 
                            fontFamily: "monospace" 
                          }}
                          labelStyle={{ color: "#a1a1aa", fontWeight: "bold" }}
                        />
                        <Area 
                          name="Revenue Projected"
                          type="monotone" 
                          dataKey="revenueProjected" 
                          stroke="#10b981" 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#colorRevSim)" 
                        />
                        <Area 
                          name="Expenses Control"
                          type="monotone" 
                          dataKey="costsProjected" 
                          stroke="#f59e0b" 
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                          fillOpacity={1} 
                          fill="url(#colorCostSim)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Productivity Amplification Curve */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-zinc-100 tracking-wider uppercase">PRODUCTIVITY METRIC CURVE</h3>
                    <p className="text-[10px] text-zinc-500 font-mono">Simulated throughput rating index across 4 execution cycles</p>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={simulatedSimValues}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid stroke="#1c1c1f" strokeDasharray="3 3" vertical={false} />
                        <XAxis 
                          dataKey="month" 
                          stroke="#52525b" 
                          fontSize={10} 
                          fontFamily="monospace"
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis 
                          stroke="#52525b" 
                          fontSize={10} 
                          fontFamily="monospace"
                          tickLine={false}
                          axisLine={false}
                          domain={[0, 100]}
                        />
                        <Tooltip
                          contentStyle={{ 
                            backgroundColor: "#09090b", 
                            borderColor: "#27272a", 
                            fontSize: "11px", 
                            borderRadius: "8px", 
                            fontFamily: "monospace" 
                          }}
                        />
                        <Bar 
                          name="Productivity index" 
                          dataKey="productivityProjected" 
                          fill="#34d399" 
                          radius={[4, 4, 0, 0]}
                          maxBarSize={30}
                        />
                        <Bar 
                          name="Baseline standard" 
                          dataKey="productivityBaseline" 
                          fill="#27272a" 
                          radius={[4, 4, 0, 0]}
                          maxBarSize={30}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* Bottlenecks and Chores Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Column: Bottlenecks */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <div>
                    <span className="text-[9px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      Drill-down Root Roadblocks
                    </span>
                    <h3 className="text-sm font-bold font-mono text-zinc-100 tracking-tight mt-1.5">
                      Identified Enterprise Bottlenecks
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {analysis.bottlenecks.map((item, idx) => (
                      <div key={idx} className="flex gap-3 p-3 rounded-lg bg-zinc-900/40 border border-zinc-850 items-start">
                        <div className="w-5 h-5 rounded-full bg-zinc-850 flex items-center justify-center text-[10px] font-mono text-zinc-400 select-none font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed font-sans">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column: Repetitive Chores */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <div>
                    <span className="text-[9px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      Wasted Labor Audits
                    </span>
                    <h3 className="text-sm font-bold font-mono text-zinc-100 tracking-tight mt-1.5">
                      Repetitive Work Slated For Destruction
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {analysis.repetitiveWork.map((item, idx) => (
                      <div key={idx} className="flex gap-3 p-3 rounded-lg bg-zinc-900/40 border border-zinc-850 items-start">
                        <div className="w-5 h-5 rounded-full bg-zinc-850 flex items-center justify-center text-[10px] font-mono text-zinc-400 select-none font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed font-sans">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Part 3: VBOS Automation Blueprints Suite */}
              <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-mono font-bold text-zinc-100 tracking-wider uppercase">API & INTEGRATION PIPELINE AUTOMATION SUITE</h3>
                  <p className="text-xs text-zinc-500 font-mono">Technical flow blueprints designed to completely obsolete manual coordination overhead</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {analysis.automations.map((automation, idx) => {
                    const scaledHoursSaved = Math.round(automation.annualHoursSaved * (automationEfficiencyFactor/100));
                    return (
                      <div key={idx} className="bg-zinc-900/50 hover:bg-zinc-905 border border-zinc-800 p-4 rounded-xl relative flex flex-col justify-between transition-all">
                        <div>
                          <div className="flex items-start justify-between">
                            <span className="text-[9px] font-mono bg-zinc-850 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded uppercase">
                              Blueprint {idx + 1}
                            </span>
                            <span className="text-emerald-400 font-mono text-xs font-bold leading-none flex items-center gap-1">
                              <Sparkle className="w-3.5 h-3.5" /> Reclaim {scaledHoursSaved}h / Year
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-zinc-100 tracking-tight mt-3">{automation.task}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed font-sans mt-2">
                            {automation.strategy}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-zinc-800/65">
                          <div className="flex flex-col gap-1">
                            <span className="text-[8px] font-mono font-semibold text-zinc-650 uppercase">SUGGESTED TECH INTEGRATOR</span>
                            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/5 py-1 px-2 rounded border border-emerald-500/10 truncate block text-center">
                              {automation.toolSuggested}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* Tab Content C: SYSTEM TACTICAL EXECUTION ROADMAP */}
          {activeTab === "timeline" && analysis && (
            <div className="space-y-6 animate-fade-in" id="timeline-panel">
              
              {/* Tactical Horizon Header Block */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <h2 className="text-sm font-mono font-bold text-zinc-100 uppercase tracking-wider">
                    OPERATIONAL EXECUTION TIMELINE BOARD
                  </h2>
                  <p className="text-xs text-zinc-500 font-mono mt-0.5">
                    Check off task objectives as they are systematically integrated. Task metrics dynamically track efficiency yields.
                  </p>
                </div>
                
                {/* Simulated Progress Meter */}
                <div className="w-full md:w-64">
                  <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400 mb-1">
                    <span>ROADMAP ALIGNMENT</span>
                    <span className="font-bold text-emerald-300">{roadmapCompletionPercent}%</span>
                  </div>
                  <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-zinc-800">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_#10b981]" 
                      style={{ width: `${roadmapCompletionPercent}%` }}
                    />
                  </div>
                  <span className="text-[8.5px] font-mono text-zinc-650 mt-1 block">
                    {completedRoadmapTasksCount} of {totalRoadmapTasksCount} steps completed
                  </span>
                </div>
              </div>

              {/* The Absolute Highest-Lev Next Action Block */}
              <div className="bg-zinc-950 border border-emerald-500/50 bg-gradient-to-tr from-zinc-950 to-emerald-950/10 p-5 rounded-xl border-l-[6px] relative">
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" /> TARGET #1 HIGHEST LEVERAGE NEXT ACTION
                </div>
                <h3 className="text-base font-bold text-zinc-100 font-mono tracking-tight mt-3">
                  {analysis.nextAction.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans mt-1.5 max-w-4xl">
                  {analysis.nextAction.description}
                </p>
                <div className="mt-4 pt-4 border-t border-zinc-800/60 flex flex-wrap items-center gap-4 text-[10px] font-mono text-zinc-500">
                  <div>
                    ESTIMATED LAUNCH HORIZON: <span className="text-zinc-200 font-bold">{analysis.nextAction.expectedResolutionDays} DAYS</span>
                  </div>
                  <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full" />
                  <div>
                    DIFFICULTY FACTOR: <span className="text-emerald-400 font-bold uppercase">LOW FRICTION</span>
                  </div>
                </div>
              </div>

              {/* Roadmap Phases Grid (0-24Hr, 7Day, 30Day, 90Day) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Phase 1: 0-24 Hours */}
                <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl space-y-4">
                  <div className="flex justify-between items-center pb-2.5 border-b border-zinc-850">
                    <span className="text-[10px] font-mono font-bold text-amber-400 uppercase bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10">Phase 01</span>
                    <span className="text-xs font-bold font-mono text-zinc-300">0 - 24 Hours: Setup & Audit</span>
                  </div>
                  <div className="space-y-2.5">
                    {analysis.implementationPlan.hours24.map((task, idx) => {
                      const key = `hours24-${idx}`;
                      const isDone = !!completedTasks[key];
                      return (
                        <div 
                          key={idx} 
                          onClick={() => handleToggleTask(key)}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer select-none transition-all ${
                            isDone 
                              ? "bg-emerald-950/20 border-emerald-500/30 text-zinc-400" 
                              : "bg-zinc-900/40 border-zinc-850 text-zinc-200 hover:border-zinc-800 hover:bg-zinc-900"
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-zinc-700" />
                            )}
                          </div>
                          <span className={`text-xs leading-normal font-sans ${isDone ? "line-through opacity-70" : ""}`}>{task}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Phase 2: 7 Days */}
                <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl space-y-4">
                  <div className="flex justify-between items-center pb-2.5 border-b border-zinc-850">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Phase 02</span>
                    <span className="text-xs font-bold font-mono text-zinc-300">Next 7 Days: Establish Integration Hooks</span>
                  </div>
                  <div className="space-y-2.5">
                    {analysis.implementationPlan.days7.map((task, idx) => {
                      const key = `days7-${idx}`;
                      const isDone = !!completedTasks[key];
                      return (
                        <div 
                          key={idx} 
                          onClick={() => handleToggleTask(key)}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer select-none transition-all ${
                            isDone 
                              ? "bg-emerald-950/20 border-emerald-500/30 text-zinc-400" 
                              : "bg-zinc-900/40 border-zinc-850 text-zinc-200 hover:border-zinc-800 hover:bg-zinc-900"
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-zinc-700" />
                            )}
                          </div>
                          <span className={`text-xs leading-normal font-sans ${isDone ? "line-through opacity-70" : ""}`}>{task}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Phase 3: 30 Days */}
                <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl space-y-4">
                  <div className="flex justify-between items-center pb-2.5 border-b border-zinc-850">
                    <span className="text-[10px] font-mono font-bold text-purple-400 uppercase bg-purple-500/5 px-2 py-0.5 rounded border border-purple-500/10">Phase 03</span>
                    <span className="text-xs font-bold font-mono text-zinc-300">Next 30 Days: System Training & Forms</span>
                  </div>
                  <div className="space-y-2.5">
                    {analysis.implementationPlan.days30.map((task, idx) => {
                      const key = `days30-${idx}`;
                      const isDone = !!completedTasks[key];
                      return (
                        <div 
                          key={idx} 
                          onClick={() => handleToggleTask(key)}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer select-none transition-all ${
                            isDone 
                              ? "bg-emerald-950/20 border-emerald-500/30 text-zinc-400" 
                              : "bg-zinc-900/40 border-zinc-850 text-zinc-200 hover:border-zinc-800 hover:bg-zinc-900"
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-zinc-700" />
                            )}
                          </div>
                          <span className={`text-xs leading-normal font-sans ${isDone ? "line-through opacity-70" : ""}`}>{task}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Phase 4: 90 Days */}
                <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl space-y-4">
                  <div className="flex justify-between items-center pb-2.5 border-b border-zinc-850">
                    <span className="text-[10px] font-mono font-bold text-sky-400 uppercase bg-sky-500/5 px-2 py-0.5 rounded border border-sky-500/10">Phase 04</span>
                    <span className="text-xs font-bold font-mono text-zinc-300">Next 90 Days: Moat Architecture scale</span>
                  </div>
                  <div className="space-y-2.5">
                    {analysis.implementationPlan.days90.map((task, idx) => {
                      const key = `days90-${idx}`;
                      const isDone = !!completedTasks[key];
                      return (
                        <div 
                          key={idx} 
                          onClick={() => handleToggleTask(key)}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer select-none transition-all ${
                            isDone 
                              ? "bg-emerald-950/20 border-emerald-500/30 text-zinc-400" 
                              : "bg-zinc-900/40 border-zinc-850 text-zinc-200 hover:border-zinc-800 hover:bg-zinc-900"
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-zinc-700" />
                            )}
                          </div>
                          <span className={`text-xs leading-normal font-sans ${isDone ? "line-through opacity-70" : ""}`}>{task}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Tab Content D: INTERACTIVE ASSUMPTION CHALLENGER & BRAINSTORM SANDBOX */}
          {activeTab === "assumptions" && (
            <div className="space-y-6 animate-fade-in" id="assumptions-panel">
              
              {/* Introduction header */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
                <span className="text-[9px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                  Intel Doctrine: Challenge Unconscious Habitual Beliefs
                </span>
                <h2 className="text-lg font-bold font-mono tracking-tight text-zinc-100 mt-2">
                  First-Principles Assumption Disruption Deck
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans mt-1">
                  Established corporate habits often look practical on index cards. By breaking goals (like staffing or customer acquisition) into basic elements of labor and transaction coordination, we unveil where wasted friction is being masked.
                </p>
              </div>

              {/* Dynamic Interactive First Principles Sandbox Input */}
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-mono font-bold text-emerald-400 tracking-wider flex items-center gap-1.5 uppercase">
                    <Lightbulb className="w-4 h-4 text-emerald-450" />
                    Interactive First Principles Sandbox
                  </h3>
                  <p className="text-[10px] text-zinc-500 font-mono">Submit a common standard operating belief you hold to let VBOS dissect potential hidden waste</p>
                </div>

                <form onSubmit={handleSendCustomAssumption} className="flex gap-2">
                  <input
                    type="text"
                    value={customAssumption}
                    onChange={(e) => setCustomAssumption(e.target.value)}
                    placeholder="e.g. 'We need to deploy paid ads on TikTok to increase our service client acquisition...'"
                    className="flex-1 bg-zinc-950 border border-zinc-800 text-xs rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 text-zinc-205 font-sans"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-emerald-500 text-zinc-950 hover:bg-emerald-400 transition-all font-mono font-bold text-xs rounded-lg flex items-center gap-1.5 shrink-0 shadow-[0_0_12px_rgba(16,185,129,0.1)]"
                  >
                    <span>Analyze</span> <ArrowRight className="w-3.5 h-3.5 text-zinc-950" />
                  </button>
                </form>
              </div>

              {/* Grid of challenged assumptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Dynamically parsed custom + preloaded assumptions */}
                {(analysis?.challengeAssumptions || brainstormPivots).map((item, idx) => (
                  <div key={idx} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Badge / Category Header */}
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono bg-zinc-900 border border-zinc-850 text-zinc-400 px-2.5 py-1 rounded-md font-semibold tracking-wide uppercase">
                          {item.assumption.toLowerCase().includes("hire") || item.assumption.toLowerCase().includes("salesperson") ? "FTE ALLOCATION" : "TACTICAL ASSUMPTION"}
                        </span>
                        <span className="text-[9.5px] font-mono text-zinc-650 font-bold">#0{idx+1}</span>
                      </div>

                      {/* Title standard logic */}
                      <div className="mt-4">
                        <span className="text-[8.5px] font-mono font-bold text-zinc-550 block uppercase">Standard Corporate Premise</span>
                        <h4 className="text-xs font-semibold text-zinc-300 italic font-sans mt-0.5">
                          &ldquo;{item.assumption}&rdquo;
                        </h4>
                      </div>

                      {/* Displaced truth / reality check */}
                      <div className="mt-4 p-3 bg-rose-500/5 rounded-lg border border-rose-500/10">
                        <span className="text-[8.5px] font-mono font-bold text-rose-400 block uppercase">Reality check Friction</span>
                        <p className="text-xs text-zinc-300 font-medium leading-relaxed font-sans mt-1">
                          {item.realityCheck}
                        </p>
                      </div>

                      {/* First Principles solution */}
                      <div className="mt-4 p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                        <span className="text-[8.5px] font-mono font-bold text-emerald-400 block tracking-wide uppercase flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-450" /> First-Principles Alignment Pivot
                        </span>
                        <p className="text-xs text-zinc-200 leading-relaxed font-sans font-medium mt-1">
                          {item.firstPrinciplesPivot}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* Tab Content E: VOICE AI ASSISTANT TERMINAL */}
          {activeTab === "assistant" && (
            <VBOSTerminal analysis={analysis} activeAgent={selectedAgent} />
          )}

          {/* Tab Content F: GOOGLE WORKSPACE SYNC HUBS */}
          {activeTab === "workspace" && (
            <WorkspaceSync analysis={analysis} />
          )}

        </div>

      </div>

    </div>
  );
}
