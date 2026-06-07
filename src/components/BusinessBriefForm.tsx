import React, { useState } from "react";
import { CompanyProfile, VBOSAgentType } from "../types";
import { Sparkles, Building2, HelpCircle } from "lucide-react";

interface BusinessBriefFormProps {
  onSubmit: (profile: CompanyProfile) => void;
  isLoading: boolean;
  selectedAgent: VBOSAgentType;
}

const INDUSTRY_PRESETS = [
  {
    label: "SaaS (Software)",
    companyName: "CloudScale Analytics",
    industry: "Cloud & Developer Tools",
    businessModel: "SaaS (Software as a Service)",
    monthlyRevenue: 45000,
    monthlyCosts: 32000,
    employeeCount: 6,
    techStack: "HubSpot, Slack, Stripe, AWS, React, Intercom",
    coreChallenge: "Lead-to-demo conversion is leaking, and customer success engineers spend 20h/week copy-pasting customer database parameters."
  },
  {
    label: "Marketing Agency",
    companyName: "Nexus Creative Partners",
    industry: "Creative Services & Marketing",
    businessModel: "Digital Service agency",
    monthlyRevenue: 85000,
    monthlyCosts: 62000,
    employeeCount: 12,
    techStack: "ClickUp, Slack, GSuite, Figma, Typeform, Quickbooks",
    coreChallenge: "Onboarding clients takes 4 days of manual file requests, email ping-pong, and manual client portal creations."
  },
  {
    label: "Shopify Ecom",
    companyName: "Velo Threads",
    industry: "Apparel & Direct-to-Consumer",
    businessModel: "E-Commerce",
    monthlyRevenue: 120000,
    monthlyCosts: 95000,
    employeeCount: 3,
    techStack: "Shopify, Klaviyo, Gorgias, Slack, Zapier, Meta Ads",
    coreChallenge: "Overlapping tool subscriptions and high support tickets asking for invoice copies and shipment tracking."
  },
  {
    label: "Local Trade Clinic",
    companyName: "Apex Physical Therapy",
    industry: "Healthcare & Local Services",
    businessModel: "Direct Patient/Consumer Service",
    monthlyRevenue: 38000,
    monthlyCosts: 25000,
    employeeCount: 4,
    techStack: "Zenoti, QuickBooks, Gmail, Excel spreadsheet tracker",
    coreChallenge: "Coordinating schedules with patients is highly manual. Front desk spends 15 hours a week manually calling to confirm bookings."
  }
];

export default function BusinessBriefForm({ onSubmit, isLoading, selectedAgent }: BusinessBriefFormProps) {
  const [form, setForm] = useState<CompanyProfile>({
    name: "Apex Ventures",
    industry: "B2B Technology",
    businessModel: "SaaS",
    monthlyRevenue: 28000,
    monthlyCosts: 22000,
    employeeCount: 4,
    techStack: "Slack, Gmail, Stripe, Excel",
    coreChallenge: "Manual data entries take 10h/week per person, causing bottlenecks in delivery."
  });

  const applyPreset = (preset: typeof INDUSTRY_PRESETS[0]) => {
    setForm({
      name: preset.companyName,
      industry: preset.industry,
      businessModel: preset.businessModel,
      monthlyRevenue: preset.monthlyRevenue,
      monthlyCosts: preset.monthlyCosts,
      employeeCount: preset.employeeCount,
      techStack: preset.techStack,
      coreChallenge: preset.coreChallenge
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === "monthlyRevenue" || name === "monthlyCosts" || name === "employeeCount" 
        ? Math.max(0, parseFloat(value) || 0)
        : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6" id="business-brief-desk">
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 pb-5 border-b border-zinc-900 mb-6">
        <div>
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2 font-mono">
            <Building2 className="w-5 h-5 text-emerald-400" />
            BUSINESS BRIEFING DESK
          </h2>
          <p className="text-xs text-zinc-500 font-mono">Formulate company structural telemetry to deploy the VBOS Engine</p>
        </div>

        {/* Presets Quick Board */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono text-zinc-600 font-bold uppercase tracking-wider block mr-1 lg:inline">Presets:</span>
          {INDUSTRY_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2.5 py-1 text-[10px] font-mono rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 transition-all font-semibold"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Company Name */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Company Name</label>
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleInputChange}
              className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="e.g. Acme Inc"
            />
          </div>

          {/* Industry Verticals */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Industry Vertical</label>
            <input
              type="text"
              name="industry"
              required
              value={form.industry}
              onChange={handleInputChange}
              className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="e.g., E-Commerce Logistics"
            />
          </div>

          {/* Business Model */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Business Model Type</label>
            <input
              type="text"
              name="businessModel"
              required
              value={form.businessModel}
              onChange={handleInputChange}
              className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="e.g., SaaS, Bespoke Services, Local Trades"
            />
          </div>

          {/* Team size */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Team Size (FTEs)</label>
            <input
              type="number"
              name="employeeCount"
              required
              min="1"
              value={form.employeeCount}
              onChange={handleInputChange}
              className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="e.g., 5"
            />
          </div>

          {/* Monthly Revenue */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Current Monthly revenue ($ USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-zinc-500 text-xs font-mono">$</span>
              <input
                type="number"
                name="monthlyRevenue"
                required
                min="0"
                value={form.monthlyRevenue}
                onChange={handleInputChange}
                className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg pl-7 pr-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                placeholder="40000"
              />
            </div>
          </div>

          {/* Monthly Costs */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Current Monthly Costs ($ USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-zinc-500 text-xs font-mono">$</span>
              <input
                type="number"
                name="monthlyCosts"
                required
                min="0"
                value={form.monthlyCosts}
                onChange={handleInputChange}
                className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg pl-7 pr-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                placeholder="30000"
              />
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Current Software Tech Stack</label>
          <input
            type="text"
            name="techStack"
            value={form.techStack}
            onChange={handleInputChange}
            className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            placeholder="Hubspot, Google Sheets, Slack, Zapier, Zendesk..."
          />
        </div>

        {/* Core Challenge */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">Core Operational Challenge / Bottleneck</label>
          <textarea
            name="coreChallenge"
            required
            rows={3}
            value={form.coreChallenge}
            onChange={handleInputChange}
            className="w-full bg-zinc-900 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs font-sans text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 resize-none"
            placeholder="What is the single biggest bottleneck sucking time or preventing growth?"
          />
        </div>

        {/* Deploy OS Trigger Button */}
        <div className="pt-3">
          <button
            type="submit"
            disabled={isLoading}
            id="vbos-deploy-btn"
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-xs font-bold font-mono tracking-wider transition-all bg-emerald-500 hover:bg-emerald-400 text-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.15)]"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-zinc-950" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                BOOTING INTEL ENGINE...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-zinc-950" />
                DEPLOY {selectedAgent.toUpperCase()} INTEL NODE
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
