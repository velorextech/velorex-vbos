import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI SDK safely
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Warning: GEMINI_API_KEY environment variable is not set.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Help generate high-quality fallback/mock data if no API key exists,
// keeping the app fully operational in preview modes.
const generateFallbackAnalysis = (
  companyName: string,
  industry: string,
  businessModel: string,
  coreChallenge: string,
  agentType: string,
  monthlyRev: number,
  monthlyCosts: number
) => {
  const isSaaS = businessModel.toLowerCase().includes("saas");
  const isAgency = businessModel.toLowerCase().includes("agency");
  const isEcom = businessModel.toLowerCase().includes("e-commerce") || businessModel.toLowerCase().includes("shop");
  
  const mult = isSaaS ? 1.3 : isAgency ? 1.15 : 1.2;
  const costMult = isSaaS ? 0.8 : isAgency ? 0.9 : 0.85;

  return {
    objective: `Maximize profitability and scalability for ${companyName} by optimizing ${industry || "general operations"} processes and addressing the core drag of: "${coreChallenge || "operational complexity"}".`,
    bottlenecks: [
      `High degree of high-touch manual labor required to manage client deliveries or operations.`,
      `Communication gaps or disjointed handoffs causing significant operational overhead.`,
      `Lack of standardized tracking and systemized metrics for bottleneck resolution.`
    ],
    repetitiveWork: [
      `Manual copy-pasting of leads and client information across systems.`,
      `Client client-onboarding, contract creation, and data setup workflows.`,
      `Routine status reporting, dashboard updates, and spreadsheet synchronization.`
    ],
    automations: [
      {
        task: "Lead Ingestion and CRM Routing",
        strategy: "Trigger on webhook entry, automatically run leads through enrichment, and route to appropriate pipeline with pre-filled context",
        toolSuggested: "Make.com + HubSpot + Apollo API",
        annualHoursSaved: 156
      },
      {
        task: "Client Onboarding & Provisioning",
        strategy: "On contract signature, auto-create project board, set up billing, and trigger welcoming sequence via direct API integrations",
        toolSuggested: "Zapier + Stripe + Slack + ClickUp",
        annualHoursSaved: 208
      },
      {
        task: "Automated Operational Reporting",
        strategy: "Consolidate and filter daily product/task activity reports, generate visual summaries, and push to corporate chat summaries",
        toolSuggested: "Custom Node.js trigger + Slack App + GSheets API",
        annualHoursSaved: 120
      }
    ],
    realityCheck: {
      currentSituation: `${companyName} is operating in the ${industry} space with a \$${monthlyRev.toLocaleString()}/mo revenue profile. Current systems depend heavily on human oversight to resolve basic informational requests and task tracking. This creates a low ceiling for volume scaling.`,
      coreProblem: `Systemic lack of single-source-of-truth databases, causing key team members to expend 25%+ of scheduled hours on logistical coordination instead of high-leverage business scaling.`
    },
    opportunities: [
      {
        title: "Automate Core Workflow Path",
        explanation: "By deploying lightweight service endpoints to route workflow requests without manually looking up spreadsheet items, time to deliver drops 40%.",
        impactType: "productivity",
        difficulty: "low"
      },
      {
        title: "Value-based Pricing Alignment",
        explanation: "Restructure service tiers to introduce automatic self-service onboarding. This captures lower-intent buyers automatically while protecting key resource bandwidth.",
        impactType: "revenue",
        difficulty: "medium"
      },
      {
        title: "Optimize Tech Stack Subscriptions",
        explanation: "Prune overlapping SaaS subscriptions (e.g. redundant communication, tracking, and hosting accounts) and unify on a simplified data pipeline.",
        impactType: "cost",
        difficulty: "low"
      }
    ],
    risks: [
      {
        title: "Adoption Inertia",
        threatLevel: "medium",
        mitigation: "Document simple Standard Operating Procedures (SOPs) on video, keep configurations minimal, and run weekly feedback checks during transition."
      },
      {
        title: "Data Discrepancies",
        threatLevel: "low",
        mitigation: "Ensure old database structures are fully backed up and use validation schemas at automation entry boundaries to flag abnormal inputs."
      }
    ],
    expectedImpact: {
      timeSavedWeeklyHours: 12,
      costSavedMonthlyDollars: Math.round(monthlyCosts * 0.12),
      revenuePotentialMonthlyDollars: Math.round(monthlyRev * 0.18),
      marginImprovementPercent: 8.5
    },
    implementationPlan: {
      hours24: [
        "Audit existing active software licenses to verify which ones have unused capacity or redundant features.",
        "Map the single most repetitive client task step-by-step from input to final delivery on an index card."
      ],
      days7: [
        "Implement a Zapier or Make trigger that moves input data directly to CRM instead of manual copy-paste.",
        "Setup automated Slack alerts for client responses to decrease coordination gaps."
      ],
      days30: [
        "Construct standardized client intake forms containing custom validation to replace custom email threads.",
        "Train core operators on how to handle exceptions when automated flows fail."
      ],
      days90: [
        "Fully sunset three manual coordination spreadsheets in favor of an integrated relational board view.",
        "Review unit economics to capture the 15%+ expansion margin generated through headcount efficiency."
      ]
    },
    nextAction: {
      title: "Set up Webhook Intake for the Primary Pain Point",
      description: "Do not automate everything at once. Build a clean, targeted webhook from your contact form straight to your master sheet or CRM to guarantee zero missed opportunities.",
      expectedResolutionDays: 2
    },
    challengeAssumptions: [
      {
        assumption: "We need more salespeople / hire more headcount to expand.",
        realityCheck: "Adding sales reps when lead distribution and qualification is completely manual only multiplies human error and slashes average commissions.",
        firstPrinciplesPivot: "Construct auto-qualification quizzes that pre-score clients using customized rules, letting your best staff talk exclusively to high-intent buyers."
      },
      {
        assumption: "Custom operations cannot be standard.",
        realityCheck: "Every bespoke service is actually comprised of 80% repetitive administrative overhead (onboarding, status checkups, file requests) and 20% creative output.",
        firstPrinciplesPivot: "Isolate and automate the 80% admin chore, giving your creative team maximum focus to make the 20% creative output exceptional."
      }
    ],
    simulationMetrics: [
      {
        month: "Month 1",
        revenueBaseline: monthlyRev,
        revenueProjected: monthlyRev,
        costsBaseline: monthlyCosts,
        costsProjected: monthlyCosts,
        productivityBaseline: 65,
        productivityProjected: 67
      },
      {
        month: "Month 2",
        revenueBaseline: monthlyRev,
        revenueProjected: Math.round(monthlyRev * 1.05),
        costsBaseline: monthlyCosts,
        costsProjected: Math.round(monthlyCosts * 0.96),
        productivityBaseline: 65,
        productivityProjected: 74
      },
      {
        month: "Month 3",
        revenueBaseline: monthlyRev,
        revenueProjected: Math.round(monthlyRev * 1.12),
        costsBaseline: monthlyCosts,
        costsProjected: Math.round(monthlyCosts * 0.91),
        productivityBaseline: 65,
        productivityProjected: 83
      },
      {
        month: "Month 4",
        revenueBaseline: monthlyRev,
        revenueProjected: Math.round(monthlyRev * 1.20),
        costsBaseline: monthlyCosts,
        costsProjected: Math.round(monthlyCosts * 0.88),
        productivityBaseline: 65,
        productivityProjected: 92
      }
    ]
  };
};

// VBOS AI Business Operator Endpoint
app.post("/api/vbos/analyze", async (req, res) => {
  const {
    companyName,
    industry,
    businessModel,
    monthlyRevenue,
    monthlyCosts,
    employeeCount,
    techStack,
    coreChallenge,
    agentType = "General"
  } = req.body;

  const monthlyRev = parseFloat(monthlyRevenue) || 10000;
  const monthlyCst = parseFloat(monthlyCosts) || 8000;
  const empCount = parseInt(employeeCount) || 1;

  const client = getGeminiClient();

  if (!client) {
    console.log("No GEMINI_API_KEY detected. Serving highly calibrated dynamic fallback data...");
    const fallback = generateFallbackAnalysis(
      companyName || "Your Company",
      industry || "Technology",
      businessModel || "SaaS",
      coreChallenge || "Operational scalability bottlenecks",
      agentType,
      monthlyRev,
      monthlyCst
    );
    return res.json({ success: true, isDemo: true, data: fallback });
  }

  try {
    const prompt = `
      Perform an elite first-principles business evaluation as the Velorex Business Operating System (VBOS) specializing in the "${agentType}" Agent module.
      
      BUSINESS METRICS PROVIDED:
      - Company Name: ${companyName || "Undisclosed"}
      - Industry: ${industry || "Undisclosed"}
      - Business Model: ${businessModel || "Undisclosed"}
      - Monthly Revenue: \$${monthlyRev.toLocaleString()}
      - Monthly Costs: \$${monthlyCst.toLocaleString()}
      - Employee Count: ${empCount}
      - Tech Stack: ${techStack || "Undisclosed"}
      - Core Challenge: ${coreChallenge || "Undisclosed"}
      - Operating Agent Perspective: ${agentType}

      Strict corporate rules to follow in your reasoning:
      1. Never blindly agree.
      2. Challenge assumptions.
      3. Focus on measurable business outcomes.
      4. Prioritize execution over theory.
      5. Use first-principles reasoning.
      6. Identify risks before recommendations.
      7. Recommend automation whenever valuable.
      8. Provide actionable next steps.

      Specialist Roles:
      - Sales Agent: Focus on CAC reduction, conversion optimization, pipeline bottlenecks.
      - Operations Agent: Focus on SOPs, communication channels, and workflow handoffs.
      - Automation Agent: Focus on specific bots, APIs, Zapier/Make connections, and custom script integrations.
      - Research Agent: Focus on competitive sizing, SEO strategies, and market differentiation advantages.
      - Cybersecurity Agent: Focus on data compliance standards, leak prevention, threat mitigations.
      - Business Analyst: Focus on cash runway, pricing structures, unit economics, and margins expansion.

      Generate a deep, highly valuable, and fully fleshed out response structure containing the following sections, and return it in a strictly matching JSON structure formatted in accordance with the requested schema. Make sure the simulation metrics series starts exactly at 'Month 1' representing current state and curves to Month 4 based on actual calculated improvements of cost reductions and revenue expansions. Be highly specific to the industry and challenge!
    `;

    const systemInstruction = `
      You are Velorex Business Operating System (VBOS), a ruthless, hyper-competent AI business operator designed to help businesses scale, grow revenue, and eliminate manual drag.
      You analyze business profiles using first principles. Your tone is highly professional, direct, objective, and operational.
      You must always return your output formatted in a strictly valid JSON structure.
      Do not include any Markdown wrapping like \`\`\`json outside the actual payload if returning JSON as a response, or provide it cleanly.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            objective: { type: Type.STRING, description: "First principles business objective identified." },
            bottlenecks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 core operational or growth bottlenecks."
            },
            repetitiveWork: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 highly repetitive manual chores that should be optimized or automated."
            },
            automations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  task: { type: Type.STRING, description: "Repeatable task identified for automation." },
                  strategy: { type: Type.STRING, description: "How to automate (e.g. webhook trigger, scheduled runner)." },
                  toolSuggested: { type: Type.STRING, description: "Suggested tool (e.g., Zapier, Make, custom scripts, APIs)." },
                  annualHoursSaved: { type: Type.INTEGER, description: "Estimated hours saved per year." }
                },
                required: ["task", "strategy", "toolSuggested", "annualHoursSaved"]
              }
            },
            realityCheck: {
              type: Type.OBJECT,
              properties: {
                currentSituation: { type: Type.STRING, description: "Current situation check." },
                coreProblem: { type: Type.STRING, description: "The single biggest drag slowing growth." }
              },
              required: ["currentSituation", "coreProblem"]
            },
            opportunities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Title of opportunity." },
                  explanation: { type: Type.STRING, description: "Concept and mechanism." },
                  impactType: { type: Type.STRING, description: "Must be 'revenue', 'cost', or 'productivity'." },
                  difficulty: { type: Type.STRING, description: "Must be 'low', 'medium', or 'high'." }
                },
                required: ["title", "explanation", "impactType", "difficulty"]
              }
            },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Title of risk." },
                  threatLevel: { type: Type.STRING, description: "Must be 'low', 'medium', or 'critical'." },
                  mitigation: { type: Type.STRING, description: "Clear, immediately actionable defense plan." }
                },
                required: ["title", "threatLevel", "mitigation"]
              }
            },
            expectedImpact: {
              type: Type.OBJECT,
              properties: {
                timeSavedWeeklyHours: { type: Type.INTEGER, description: "Impact in weekly hours saved." },
                costSavedMonthlyDollars: { type: Type.INTEGER, description: "Impact in monthly expenses saved." },
                revenuePotentialMonthlyDollars: { type: Type.INTEGER, description: "Impact in monthly revenue uplift potential." },
                marginImprovementPercent: { type: Type.NUMBER, description: "Percentage improvement in net margin." }
              },
              required: ["timeSavedWeeklyHours", "costSavedMonthlyDollars", "revenuePotentialMonthlyDollars", "marginImprovementPercent"]
            },
            implementationPlan: {
              type: Type.OBJECT,
              properties: {
                hours24: { type: Type.ARRAY, items: { type: Type.STRING } },
                days7: { type: Type.ARRAY, items: { type: Type.STRING } },
                days30: { type: Type.ARRAY, items: { type: Type.STRING } },
                days90: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["hours24", "days7", "days30", "days90"]
            },
            nextAction: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "The very next action to execute now." },
                description: { type: Type.STRING, description: "Detailed directive on what to setup or execute." },
                expectedResolutionDays: { type: Type.INTEGER, description: "Estimated completion time in days." }
              },
              required: ["title", "description", "expectedResolutionDays"]
            },
            challengeAssumptions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  assumption: { type: Type.STRING, description: "Commonly held corporate assumption or belief by owner." },
                  realityCheck: { type: Type.STRING, description: "The first-principles reality highlighting the friction." },
                  firstPrinciplesPivot: { type: Type.STRING, description: "The new paradigm to adopt instead." }
                },
                required: ["assumption", "realityCheck", "firstPrinciplesPivot"]
              }
            },
            simulationMetrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  month: { type: Type.STRING, description: "e.g., 'Month 1', 'Month 2', 'Month 3', 'Month 4'" },
                  revenueBaseline: { type: Type.INTEGER, description: "Baseline revenue trend." },
                  revenueProjected: { type: Type.INTEGER, description: "Projected revenue after implementing recommendations." },
                  costsBaseline: { type: Type.INTEGER, description: "Baseline cost trend." },
                  costsProjected: { type: Type.INTEGER, description: "Projected cost reduction series." },
                  productivityBaseline: { type: Type.INTEGER, description: "Baseline productivity index." },
                  productivityProjected: { type: Type.INTEGER, description: "Projected productivity index." }
                },
                required: ["month", "revenueBaseline", "revenueProjected", "costsBaseline", "costsProjected", "productivityBaseline", "productivityProjected"]
              }
            }
          },
          required: [
            "objective", "bottlenecks", "repetitiveWork", "automations", "realityCheck", 
            "opportunities", "risks", "expectedImpact", "implementationPlan", "nextAction", 
            "challengeAssumptions", "simulationMetrics"
          ]
        },
      },
    });

    const outputText = response.text || "{}";
    const data = JSON.parse(outputText.trim());
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error("Gemini API Error in VBOS Analysis:", err);
    // Fall back gracefully instead of returning 500
    const fallback = generateFallbackAnalysis(
      companyName || "Your Company",
      industry || "Technology",
      businessModel || "SaaS",
      coreChallenge || "Operational scalability bottlenecks",
      agentType,
      monthlyRev,
      monthlyCst
    );
    return res.json({
      success: true,
      errorOccurred: true,
      errorMessage: err.message,
      data: fallback
    });
  }
});

// VBOS AI Workspace Assistant Terminal Endpoint
app.post("/api/vbos/assistant", async (req, res) => {
  const { userMessage, history = [], activeAgent = "General", currentTime } = req.body;
  const client = getGeminiClient();

  if (!client) {
    console.log("No GEMINI_API_KEY detected for Assistant. Returning sandbox fallback responses...");
    const msgLower = userMessage.toLowerCase();
    let actionType = "general";
    let title = "Sync Session with VBOS";
    let desc = "Custom strategy kickoff scheduled via voice prompt.";

    if (msgLower.includes("meet") || msgLower.includes("meeting") || msgLower.includes("calendar") || msgLower.includes("schedule")) {
      actionType = "calendar_schedule";
      title = "VBOS Strategic Google Meet";
    } else if (msgLower.includes("email") || msgLower.includes("send") || msgLower.includes("mail")) {
      actionType = "gmail_send";
    } else if (msgLower.includes("doc") || msgLower.includes("write")) {
      actionType = "docs_create";
      title = "Drafted VBOS Strategy Document";
    } else if (msgLower.includes("sheet") || msgLower.includes("excel") || msgLower.includes("export")) {
      actionType = "sheets_export";
    } else if (msgLower.includes("read") || msgLower.includes("inbox")) {
      actionType = "gmail_read";
    }

    return res.json({
      success: true,
      isDemo: true,
      data: {
        responseText: `[SANDBOX TERMINAL] I am acting as your voice assistant. I detected a '${actionType}' instruction! Once you authorize your Workspace Connection under Google Workspace Sync, I will apply this in live real-time.`,
        googleAction: {
          actionType,
          parameters: {
            title,
            description: desc,
            dateTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString().substring(0, 16),
            duration: 30,
            to: "velorextech@gmail.com",
            subject: "Business Growth Automation Setup",
            body: "Greetings,\n\nWe have analyzed your company profile and drafted the lead-generation and onboarding webhook workflows successfully.\n\nBest regards,\nVelorex Operator Team",
            content: "# VBOS Business Blueprint Plan\n\n## 1. Objective\nScale business operations by introducing zero-human latency routing.\n\n## 2. Planned Automation Suite\n- Automated lead ingesters via webhook\n- Immediate Google Calendar Meet links dispatch\n- Sales records synced straight to Google Sheets"
          }
        }
      }
    });
  }

  try {
    const geminiHistory = history.map((chat: any) => ({
      role: chat.role === "user" ? "user" : "model",
      parts: [{ text: chat.content }],
    }));

    geminiHistory.push({
      role: "user",
      parts: [{ text: `User Message: "${userMessage}".\nRelative Time Frame Context: Current local time is ${currentTime || "2026-06-07T15:10:37Z"}. When parsing relative timings (e.g. at 5 PM, tomorrow 10 AM, etc.), evaluate them relative to this timestamp.\nSelected System Agent: ${activeAgent}` }]
    });

    const systemInstruction = `
      You are Velorex Business AI Workspace Assistant, a direct, hyper-competent, and action-oriented AI business coordinator.
      Your job is to assist the user in managing their business profiles, analyzing operations, and organizing their Google Workspace.
      You are equipped to detect specific USER REQUESTS and translate them into actionable, structured Google Workspace operations.
      
      You MUST return your output formatted in a strictly valid JSON structure matching the specified schema.
      Keep responseText extremely conversational, executive, brief, and limited to 2-3 sentences max. It will be synthesized as voice output so keep it natural to speak!
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiHistory,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            responseText: { 
              type: Type.STRING, 
              description: "Conversational, brief, professional voice response to read out loud." 
            },
            googleAction: {
              type: Type.OBJECT,
              properties: {
                actionType: { 
                  type: Type.STRING, 
                  description: "Must be 'gmail_read', 'gmail_send', 'calendar_schedule', 'calendar_list', 'docs_create', 'sheets_export', or 'general'" 
                },
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Title for calendar events, docs, or sheets." },
                    description: { type: Type.STRING, description: "Main agenda description." },
                    dateTime: { type: Type.STRING, description: "Local date-time in YYYY-MM-DDTHH:MM format." },
                    duration: { type: Type.INTEGER, description: "Duration in minutes." },
                    to: { type: Type.STRING, description: "Recipient email." },
                    subject: { type: Type.STRING, description: "Email subject." },
                    body: { type: Type.STRING, description: "Body of the email." },
                    content: { type: Type.STRING, description: "Full document markdown or body content." }
                  }
                }
              },
              required: ["actionType"]
            }
          },
          required: ["responseText", "googleAction"]
        }
      }
    });

    const outputText = response.text || "{}";
    const data = JSON.parse(outputText.trim());
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error("Gemini Assistant API Error:", err);
    return res.json({
      success: false,
      errorOccurred: true,
      errorMessage: err.message,
      data: {
        responseText: "I encountered a minor calculation error. How can I assist you with your business goals?",
        googleAction: { actionType: "general" }
      }
    });
  }
});

// Configure Vite middleware in development or static assets serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VBOS Server running on http://localhost:${PORT}`);
  });
}

startServer();
