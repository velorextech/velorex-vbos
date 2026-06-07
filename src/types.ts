export interface CompanyProfile {
  name: string;
  industry: string;
  businessModel: string;
  monthlyRevenue: number;
  monthlyCosts: number;
  employeeCount: number;
  techStack: string;
  coreChallenge: string;
}

export interface AutomationOpportunity {
  task: string;
  strategy: string;
  toolSuggested: string;
  annualHoursSaved: number;
}

export interface BusinessOpportunity {
  title: string;
  explanation: string;
  impactType: 'revenue' | 'cost' | 'productivity';
  difficulty: 'low' | 'medium' | 'high';
}

export interface BusinessRisk {
  title: string;
  threatLevel: 'low' | 'medium' | 'critical';
  mitigation: string;
}

export interface ExpectedImpact {
  timeSavedWeeklyHours: number;
  costSavedMonthlyDollars: number;
  revenuePotentialMonthlyDollars: number;
  marginImprovementPercent: number;
}

export interface TimelineTasks {
  hours24: string[];
  days7: string[];
  days30: string[];
  days90: string[];
}

export interface NextAction {
  title: string;
  description: string;
  expectedResolutionDays: number;
}

export interface ChallengedAssumption {
  assumption: string;
  realityCheck: string;
  firstPrinciplesPivot: string;
}

export interface SimulationMetric {
  month: string;
  revenueBaseline: number;
  revenueProjected: number;
  costsBaseline: number;
  costsProjected: number;
  productivityBaseline: number;
  productivityProjected: number;
}

export interface VBOSAnalysis {
  objective: string;
  bottlenecks: string[];
  repetitiveWork: string[];
  automations: AutomationOpportunity[];
  realityCheck: {
    currentSituation: string;
    coreProblem: string;
  };
  opportunities: BusinessOpportunity[];
  risks: BusinessRisk[];
  expectedImpact: ExpectedImpact;
  implementationPlan: TimelineTasks;
  nextAction: NextAction;
  challengeAssumptions: ChallengedAssumption[];
  simulationMetrics: SimulationMetric[];
}

export type VBOSAgentType = 
  | 'General'
  | 'Sales'
  | 'Operations'
  | 'Automation'
  | 'Research'
  | 'Cybersecurity'
  | 'BusinessAnalyst';

export interface VBOSAgentInfo {
  id: VBOSAgentType;
  title: string;
  role: string;
  badge: string;
  confidence: number;
  description: string;
  capabilities: string[];
  icon: string;
}
