import React, { useState, useEffect } from "react";
import { 
  Mail, 
  Calendar, 
  FileText, 
  FileSpreadsheet, 
  Plus, 
  Send, 
  RefreshCw, 
  Lock, 
  Settings, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  User, 
  MailWarning, 
  Sparkles,
  Search,
  CheckCircle,
  Database
} from "lucide-react";
import { 
  GoogleSession, 
  GmailMessage, 
  CalendarEvent, 
  WorkspaceFile,
  getCachedSession, 
  setCachedSession, 
  startGoogleOAuthFlow, 
  listEmails, 
  sendEmail, 
  listCalendarEvents, 
  createGoogleMeetEvent, 
  createGoogleDoc, 
  createGoogleSheet,
  SIMULATION_EMAILS,
  SIMULATION_EVENTS,
  SIMULATION_FILES
} from "../lib/googleApi";
import { VBOSAnalysis } from "../types";

interface WorkspaceSyncProps {
  analysis: VBOSAnalysis | null;
}

export default function WorkspaceSync({ analysis }: WorkspaceSyncProps) {
  const [session, setSession] = useState<GoogleSession | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(true); // Default to professional Demo Sandbox
  const [clientId, setClientId] = useState<string>(() => {
    return localStorage.getItem("vbos_google_client_id") || "";
  });
  const [showSettings, setShowSettings] = useState<boolean>(false);
  
  // Gmail State
  const [emails, setEmails] = useState<GmailMessage[]>(SIMULATION_EMAILS);
  const [selectedEmail, setSelectedEmail] = useState<GmailMessage | null>(null);
  const [composeTo, setComposeTo] = useState<string>("");
  const [composeSubject, setComposeSubject] = useState<string>("");
  const [composeBody, setComposeBody] = useState<string>("");
  const [gmailQuery, setGmailQuery] = useState<string>("");
  
  // Calendar State
  const [events, setEvents] = useState<CalendarEvent[]>(SIMULATION_EVENTS);
  const [meetTitle, setMeetTitle] = useState<string>("");
  const [meetDescription, setMeetDescription] = useState<string>("");
  const [meetDateTime, setMeetDateTime] = useState<string>("");
  const [meetDuration, setMeetDuration] = useState<number>(30);

  // Docs State
  const [docs, setDocs] = useState<WorkspaceFile[]>(SIMULATION_FILES.docs);
  const [newDocTitle, setNewDocTitle] = useState<string>("");
  const [newDocContent, setNewDocContent] = useState<string>("");

  // Sheets State
  const [sheets, setSheets] = useState<WorkspaceFile[]>(SIMULATION_FILES.sheets);
  const [newSheetTitle, setNewSheetTitle] = useState<string>("");

  // System Loading UI
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check cached session on startup
  useEffect(() => {
    const cached = getCachedSession();
    if (cached) {
      setSession(cached);
      setIsDemo(false);
    }
  }, []);

  // Fetch real Google data when session details or mode flips
  useEffect(() => {
    if (!isDemo && session) {
      fetchWorkspaceData();
    } else {
      // Revert to high visual sandbox metrics
      setEmails(SIMULATION_EMAILS);
      setEvents(SIMULATION_EVENTS);
      setDocs(SIMULATION_FILES.docs);
      setSheets(SIMULATION_FILES.sheets);
    }
  }, [isDemo, session]);

  const saveClientId = (id: string) => {
    setClientId(id);
    localStorage.setItem("vbos_google_client_id", id);
    setStatusMessage("Google Client ID cached locally.");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleGoogleConnect = async () => {
    setErrorMessage(null);
    if (!clientId.trim()) {
      setErrorMessage("Please input your Google Cloud Client ID (Implicit flow) in connection settings.");
      setShowSettings(true);
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, connect: true }));
      const newSession = await startGoogleOAuthFlow(clientId.trim());
      setSession(newSession);
      setIsDemo(false);
      setStatusMessage("Google Workspace Connected successfully!");
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "OAuth Connection aborted.");
    } finally {
      setIsLoading(prev => ({ ...prev, connect: false }));
    }
  };

  const handleDisconnect = () => {
    setCachedSession(null);
    setSession(null);
    setIsDemo(true);
    setStatusMessage("Google account disconnected safely. Sandbox active.");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const fetchWorkspaceData = async () => {
    if (!session) return;
    setErrorMessage(null);
    setIsLoading(prev => ({ ...prev, fetchAll: true }));

    try {
      const emailList = await listEmails(session.accessToken);
      setEmails(emailList);

      const calendarList = await listCalendarEvents(session.accessToken);
      setEvents(calendarList);
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Token has expired or lacking proper scopes. Re-connection recommended.");
      handleDisconnect();
    } finally {
      setIsLoading(prev => ({ ...prev, fetchAll: false }));
    }
  };

  // Compose Email
  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim()) return;

    // Security check - User confirmation check for outbound operations
    const confirmSend = window.confirm(`Send outbound email to: ${composeTo}?`);
    if (!confirmSend) return;

    setErrorMessage(null);
    setIsLoading(prev => ({ ...prev, sendEmail: true }));

    try {
      if (isDemo) {
        // Simulated Send
        const newMsg: GmailMessage = {
          id: "m_sim_" + Date.now(),
          threadId: "t_sim_" + Date.now(),
          from: "me <developer@vbos.ai>",
          subject: composeSubject,
          date: "Just now",
          snippet: composeBody.substring(0, 80) + "..."
        };
        setEmails(prev => [newMsg, ...prev]);
        setStatusMessage("Mail Sent successfully (Sandbox Sim)!");
      } else if (session) {
        const ok = await sendEmail(session.accessToken, composeTo, composeSubject, composeBody);
        if (ok) {
          setStatusMessage("Live Mail Sent successfully via Gmail REST API.");
          await fetchWorkspaceData();
        } else {
          throw new Error("API rejection on send message.");
        }
      }
      setComposeTo("");
      setComposeSubject("");
      setComposeBody("");
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to dispatch email.");
    } finally {
      setIsLoading(prev => ({ ...prev, sendEmail: false }));
    }
  };

  // Schedule Meeting
  const handleScheduleMeet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetTitle.trim() || !meetDateTime) return;

    // Security check
    const confirmMeet = window.confirm(`Schedule Google Calendar meeting: "${meetTitle}" with Google Meet room?`);
    if (!confirmMeet) return;

    setErrorMessage(null);
    setIsLoading(prev => ({ ...prev, scheduleMeet: true }));

    try {
      if (isDemo) {
        // Sandbox Event Add
        const newEv: CalendarEvent = {
          id: "e_sim_" + Date.now(),
          summary: meetTitle,
          description: meetDescription,
          start: new Date(meetDateTime).toISOString(),
          end: new Date(new Date(meetDateTime).getTime() + meetDuration * 60000).toISOString(),
          meetLink: "https://meet.google.com/vbos-simulated-room"
        };
        setEvents(prev => [newEv, ...prev]);
        setStatusMessage("Meeting Scheduled successfully with dynamic Google Meet URL (Sandbox Sim)!");
      } else if (session) {
        const created = await createGoogleMeetEvent(
          session.accessToken,
          meetTitle,
          meetDescription,
          meetDateTime,
          meetDuration
        );
        setEvents(prev => [created, ...prev]);
        setStatusMessage(`Live Meeting Scheduled! Meet Room: ${created.meetLink}`);
      }
      setMeetTitle("");
      setMeetDescription("");
      setMeetDateTime("");
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage("Failed to schedule Google Calendar event: " + err.message);
    } finally {
      setIsLoading(prev => ({ ...prev, scheduleMeet: false }));
    }
  };

  // Create Custom Document
  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;

    setErrorMessage(null);
    setIsLoading(prev => ({ ...prev, createDoc: true }));

    try {
      if (isDemo) {
        const newD: WorkspaceFile = {
          id: "d_sim_" + Date.now(),
          name: newDocTitle,
          mimeType: "application/vnd.google-apps.document",
          webViewLink: "#"
        };
        setDocs(prev => [newD, ...prev]);
        setStatusMessage("Google Doc template compiled inside Sandbox!");
      } else if (session) {
        const createdDoc = await createGoogleDoc(session.accessToken, newDocTitle, newDocContent);
        setDocs(prev => [createdDoc, ...prev]);
        setStatusMessage(`Live document created! ID: ${createdDoc.id}`);
      }
      setNewDocTitle("");
      setNewDocContent("");
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage("Failed to create Google Doc: " + err.message);
    } finally {
      setIsLoading(prev => ({ ...prev, createDoc: false }));
    }
  };

  // VBOS Stats Sheet Exporter
  const handleExportStatsToSheet = async () => {
    if (!analysis) {
      setErrorMessage("Please complete your Company Briefing Desk analysis first to compile statistics.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(prev => ({ ...prev, exportStats: true }));

    const title = `${analysis.realityCheck.currentSituation ? "VBOS Strategy Stats - " + (analysis.realityCheck.currentSituation.substring(0, 15)) : "VBOS Metrics Sync"}`;
    
    // Construct sheet grid array rows
    const rows = [
      ["VELOREX BUSINESS OPERATING SYSTEM (VBOS) - METRICS PERFORMANCE REPORT"],
      ["Generated At", new Date().toLocaleString()],
      ["System Status", "Live Optimized Model"],
      [],
      ["MONTH", "BASELINE REVENUE", "PROJECTED REVENUE", "BASELINE COSTS", "PROJECTED COSTS", "BASELINE PRODUCTIVITY", "PROJECTED PRODUCTIVITY"],
    ];

    analysis.simulationMetrics.forEach(item => {
      rows.push([
        item.month,
        "$" + item.revenueBaseline.toLocaleString(),
        "$" + item.revenueProjected.toLocaleString(),
        "$" + item.costsBaseline.toLocaleString(),
        "$" + item.costsProjected.toLocaleString(),
        item.productivityBaseline.toString() + "%",
        item.productivityProjected.toString() + "%",
      ]);
    });

    try {
      if (isDemo) {
        const newS: WorkspaceFile = {
          id: "s_sim_" + Date.now(),
          name: title,
          mimeType: "application/vnd.google-apps.spreadsheet",
          webViewLink: "#"
        };
        setSheets(prev => [newS, ...prev]);
        setStatusMessage("Reclaimed metrics spreadsheet mapped perfectly (Sandbox Sim)!");
      } else if (session) {
        const createdSheet = await createGoogleSheet(session.accessToken, title, rows);
        setSheets(prev => [createdSheet, ...prev]);
        setStatusMessage(`Live Google Sheet synchronized! URL: ${createdSheet.name}`);
      }
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage("Failed to export Google Sheet: " + err.message);
    } finally {
      setIsLoading(prev => ({ ...prev, exportStats: false }));
    }
  };

  return (
    <div className="space-y-6 container mx-auto px-4 py-2" id="vbos-workspace-workspace">
      
      {/* Upper Authentication bar */}
      <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-950 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-mono font-bold text-zinc-100 uppercase tracking-wider">
              Google Workspace Connection Hub
            </h2>
          </div>
          <p className="text-xs text-zinc-400">
            {isDemo 
              ? "Running in high-fidelity sandbox. Sync leads, edit business documentation, read client mails, and host calendar sessions."
              : `Connected securely as developer workspace user: ${session?.userEmail || "Authorized"}`
            }
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto">
          {/* Mode Switch Pills */}
          <div className="bg-zinc-900 border border-zinc-800 p-0.5 rounded-lg flex text-[10px] uppercase font-mono font-bold">
            <button 
              onClick={() => setIsDemo(true)}
              className={`px-3 py-1.5 rounded-md transition-all ${isDemo ? "bg-zinc-800 text-amber-400" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              Developer Sandbox
            </button>
            <button 
              onClick={() => {
                if (!session) {
                  handleGoogleConnect();
                } else {
                  setIsDemo(false);
                }
              }}
              className={`px-3 py-1.5 rounded-md transition-all ${!isDemo && session ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              Live Google REST API
            </button>
          </div>

          {!isDemo && session ? (
            <button 
              onClick={handleDisconnect}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 border border-zinc-780 text-xs font-mono font-medium rounded-lg flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5 text-zinc-500" />
              Disconnect Sync
            </button>
          ) : (
            <button 
              onClick={handleGoogleConnect}
              disabled={isLoading.connect}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono text-xs font-bold rounded-lg flex items-center gap-2 transition-all shadow-[0_1px_12px_rgba(16,185,129,0.15)] cursor-pointer"
            >
              {isLoading.connect ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              Authorize REST APIs
            </button>
          )}

          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-lg hover:text-zinc-200"
            title="Connection Parameters Setup"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Settings Setup Area */}
      {showSettings && (
        <div className="p-5 border border-zinc-800/80 bg-zinc-900/50 rounded-xl space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-widest">Connection Setup Parameters</h3>
            <span className="text-[9px] font-mono text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">GOOGLE OAUTH CLIENT SIGN-IN</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <label className="text-zinc-400 block text-[10px] uppercase font-bold">Google Client ID (Implicit Flow Type)</label>
              <input 
                type="text" 
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Paste client ID (e.g., xxxxx-xxxx.apps.googleusercontent.com)"
                className="w-full bg-zinc-950 border border-zinc-800 p-2 text-zinc-200 font-sans tracking-wide rounded focus:outline-none focus:border-zinc-700"
              />
              <button 
                onClick={() => saveClientId(clientId)}
                className="px-2 py-1 bg-zinc-950 text-[9px] border border-zinc-850 hover:bg-zinc-900 text-emerald-400 font-mono rounded cursor-pointer"
              >
                Save Client ID
              </button>
            </div>
            
            <div className="rounded p-4 bg-zinc-950/80 border border-zinc-850/60 leading-relaxed text-zinc-400 text-[10px] font-sans">
              <span className="text-emerald-400 uppercase font-mono font-bold block mb-1">Quick Instructions for Live APIs:</span>
              1. Open the Google Developers Console.<br />
              2. Enable <strong>Calendar API, Drive API, Gmail API, Sheets API</strong> & <strong>Docs API</strong>.<br />
              3. Create OAuth 2.0 Credentials with platform type set to <strong>Web Application</strong>.<br />
              4. Add <strong>{window.location.origin}</strong> to Authorized Javascript Origins.<br />
              5. Copy the Client ID, paste it above, and hit "Authorize REST APIs".
            </div>
          </div>
        </div>
      )}

      {/* Status displays or notifications */}
      {statusMessage && (
        <div className="p-3 border border-emerald-500 bg-emerald-950/20 text-emerald-400 rounded-lg text-xs font-mono flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 border border-red-500 bg-red-950/20 text-red-400 rounded-lg text-xs font-mono flex items-center gap-2">
          <MailWarning className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Suite Split Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* SECTION A: GMAIL EMAIL DESK */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-zinc-100 tracking-wider uppercase">Gmail Inbox Desk</h3>
            </div>
            <span className="text-[9px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
              {isDemo ? "Simulated Inbox" : "Live REST Influx"}
            </span>
          </div>

          {/* Mail search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input 
              type="text" 
              placeholder="Search business emails..." 
              value={gmailQuery}
              onChange={(e) => setGmailQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-zinc-700 font-mono"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[310px]">
            {/* L: Email Items List */}
            <div className="border border-zinc-900 bg-zinc-900/10 rounded-lg overflow-y-auto p-2 space-y-2.5 h-full">
              {emails.length === 0 ? (
                <div className="text-center py-10 text-zinc-500 text-xs font-mono">No mail entries located.</div>
              ) : (
                emails
                  .filter(m => !gmailQuery || m.subject.toLowerCase().includes(gmailQuery.toLowerCase()) || m.snippet.toLowerCase().includes(gmailQuery.toLowerCase()))
                  .map((mail) => (
                    <button 
                      key={mail.id} 
                      onClick={() => setSelectedEmail(mail)}
                      className={`w-full text-left p-2.5 rounded border transition-all block ${
                        selectedEmail?.id === mail.id 
                          ? "bg-zinc-850 border-emerald-500/40 text-zinc-100" 
                          : "bg-zinc-950/60 border-zinc-850 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <div className="flex justify-between items-start text-[9px] font-mono mb-1">
                        <span className="text-zinc-500 max-w-[124px] truncate block">{mail.from}</span>
                        <span className="text-zinc-650 shrink-0">{mail.date.split(",")[1] || mail.date}</span>
                      </div>
                      <h4 className="text-xs font-bold font-mono text-zinc-300 truncate leading-tight">{mail.subject}</h4>
                      <p className="text-[10px] leading-relaxed truncate text-zinc-500 font-sans mt-1">{mail.snippet}</p>
                    </button>
                ))
              )}
            </div>

            {/* R: Selected Email View */}
            <div className="border border-zinc-900 bg-zinc-950/50 rounded-lg p-3 overflow-y-auto h-full text-xs font-sans relative flex flex-col justify-between">
              {selectedEmail ? (
                <div className="space-y-3">
                  <div className="pb-2 border-b border-zinc-900 space-y-1">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase block">FROM: {selectedEmail.from}</span>
                    <span className="text-[9px] font-mono text-zinc-500 block">ARRIVED: {selectedEmail.date}</span>
                    <h4 className="text-xs font-bold text-emerald-400 font-mono tracking-tight">{selectedEmail.subject}</h4>
                  </div>
                  <p className="text-zinc-300 leading-relaxed font-sans text-xs whitespace-pre-line">{selectedEmail.bodyText || selectedEmail.snippet}</p>
                </div>
              ) : (
                <div className="text-center py-20 text-zinc-600 font-mono text-[10px]">Select an email from the left pane to audit text details.</div>
              )}
            </div>
          </div>

          {/* Quick Create outbound mail Form */}
          <form onSubmit={handleSendEmail} className="p-3 bg-zinc-900/30 border border-zinc-900 rounded-lg space-y-3">
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="To Recipient (e.g. hello@vbos.ai)"
                value={composeTo}
                onChange={(e) => setComposeTo(e.target.value)}
                required
                className="w-1/2 bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700 font-sans"
              />
              <input 
                type="text" 
                placeholder="Subject Line"
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
                required
                className="w-1/2 bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700 font-sans"
              />
            </div>
            <textarea 
              rows={2}
              placeholder="Outline proposal payload..."
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700 font-sans resize-none"
            />
            <div className="text-right">
              <button 
                type="submit" 
                disabled={isLoading.sendEmail}
                className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono text-xs font-bold rounded flex items-center justify-center gap-1.5 ml-auto cursor-pointer"
              >
                {isLoading.sendEmail ? (
                  <RefreshCw className="w-3 animate-spin" />
                ) : (
                  <Send className="w-3 h-3" />
                )}
                Shoot Business Email
              </button>
            </div>
          </form>
        </div>

        {/* SECTION B: GOOGLE CALENDAR & MEET SCHEDULER */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-zinc-100 tracking-wider uppercase">Google Calendar & Meet Desk</h3>
            </div>
            <span className="text-[9px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
              {isDemo ? "Simulated Events" : "Live Meetings"}
            </span>
          </div>

          {/* Event Listing Grid */}
          <div className="h-[210px] overflow-y-auto space-y-2.5 p-1 border border-zinc-900 bg-zinc-900/10 rounded-lg">
            {events.length === 0 ? (
              <div className="text-center py-16 text-zinc-550 text-xs font-mono">No calendar schedules located.</div>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="p-3 bg-zinc-950 border border-zinc-850/80 rounded-lg flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-zinc-200 font-mono">{ev.summary}</h4>
                    {ev.description && <p className="text-[10px] text-zinc-500 font-sans leading-tight">{ev.description}</p>}
                    <div className="text-[9px] font-mono text-zinc-500">
                      START: <span className="text-zinc-400">{new Date(ev.start).toLocaleString()}</span>
                    </div>
                  </div>

                  {ev.meetLink && (
                    <a 
                      href={ev.meetLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 font-mono text-[9px] font-bold rounded flex items-center gap-1 shrink-0 hover:bg-emerald-500/20"
                    >
                      <Plus className="w-3 h-3" />
                      Join Google Meet
                    </a>
                  )}
                </div>
              ))
            )}
          </div>

          <span className="text-[9px] font-mono text-zinc-500 tracking-wider uppercase font-bold block">Schedule Meeting & Generate Meet Room</span>
          
          {/* Calendar form */}
          <form onSubmit={handleScheduleMeet} className="p-3 bg-zinc-900/30 border border-zinc-900 rounded-lg space-y-3 font-mono text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[9px] text-zinc-550 block uppercase font-bold">Meeting Title</label>
                <input 
                  type="text" 
                  placeholder="Kickoff, Sync, SOP review" 
                  value={meetTitle}
                  onChange={(e) => setMeetTitle(e.target.value)}
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-zinc-550 block uppercase font-bold">Time Frame (UTC/Local)</label>
                <input 
                  type="datetime-local" 
                  value={meetDateTime}
                  onChange={(e) => setMeetDateTime(e.target.value)}
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 items-end">
              <div className="space-y-1">
                <label className="text-[9px] text-zinc-550 block uppercase font-bold">Duration (Minutes)</label>
                <select 
                  value={meetDuration} 
                  onChange={(e) => setMeetDuration(parseInt(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-zinc-550 block uppercase font-bold">Detailed Agenda</label>
                <input 
                  type="text" 
                  placeholder="Notes for client onboarding..." 
                  value={meetDescription}
                  onChange={(e) => setMeetDescription(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2 text-xs rounded focus:outline-none focus:border-zinc-700 font-sans"
                />
              </div>
            </div>

            <div className="text-right pt-1.5">
              <button 
                type="submit" 
                disabled={isLoading.scheduleMeet}
                className="px-3.5 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-mono text-xs font-bold rounded flex items-center justify-center gap-1.5 ml-auto cursor-pointer"
              >
                {isLoading.scheduleMeet ? (
                  <RefreshCw className="w-3 animate-spin" />
                ) : (
                  <Calendar className="w-3.5 h-3.5" />
                )}
                Schedule Meet Session
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* LOWER ROW: GOOGLE DOCS AND GOOGLE SHEETS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* DOCS SUITE CONTAINER */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-zinc-100 tracking-wider uppercase">Google Docs Strategy Desks</h3>
            </div>
            <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 rounded uppercase font-bold">
              DOC WRITING DESK
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* L: List of Docs */}
            <div className="border border-zinc-900 bg-zinc-900/10 rounded-lg p-3 space-y-3 h-[240px] overflow-y-auto font-mono text-xs col-span-1">
              <span className="text-[9px] font-bold text-zinc-550 block tracking-widest uppercase">My Strategic Documents</span>
              {docs.length === 0 ? (
                <div className="text-center py-10 text-zinc-650">No files tracked.</div>
              ) : (
                docs.map((doc) => (
                  <div key={doc.id} className="p-2.5 bg-zinc-950 border border-zinc-850/80 rounded flex justify-between items-center gap-2">
                    <span className="truncate text-zinc-350">{doc.name}</span>
                    {doc.webViewLink && doc.webViewLink !== "#" && (
                      <a href={doc.webViewLink} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* R: Draft Doc Form */}
            <form onSubmit={handleCreateDoc} className="space-y-3 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-[9px] text-zinc-500 block uppercase font-bold">Document Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Lead Ingestion Flowchart SOP" 
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded focus:outline-none focus:border-zinc-700 font-sans text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-zinc-500 block uppercase font-bold">Document Body Text</label>
                <textarea 
                  rows={4}
                  placeholder="Type outline plans..."
                  value={newDocContent}
                  onChange={(e) => setNewDocContent(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2 rounded focus:outline-none focus:border-zinc-700 font-sans text-zinc-200 resize-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading.createDoc}
                className="w-full py-1.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-emerald-400 font-mono font-bold rounded flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isLoading.createDoc ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Draft Google Document
              </button>
            </form>
          </div>
        </div>

        {/* SHEETS SUITE CONTAINER */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-zinc-100 tracking-wider uppercase">Google Sheets Metrics Sync</h3>
            </div>
            <span className="text-[9px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
              REAL-TIME SYNC
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Left Col: Explanation on Stats sync */}
            <div className="p-4 rounded-lg bg-zinc-900/30 border border-zinc-900 space-y-3 flex flex-col justify-between text-xs">
              <div className="space-y-1.5 leading-relaxed text-zinc-400 font-sans">
                <span className="text-zinc-200 font-mono font-bold uppercase text-[10px] tracking-wider block">VBOS Automated Spreadsheet compiler</span>
                Push compiled company profiles, calculated bottlenecks, and the 4-month optimization simulation curves directly onto a styled spreadsheet. 
                This acts as a live, single-source-of-truth database for corporate operations tracking.
              </div>

              {analysis ? (
                <div className="p-2 border border-emerald-500/20 bg-emerald-500/5 rounded text-[10px] font-mono text-emerald-400 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  Performance Metrics Ready for Sync
                </div>
              ) : (
                <div className="p-2 border border-zinc-800 bg-zinc-950 rounded text-[10px] font-mono text-zinc-550">
                  ⚠️ Waiting for briefing desk analysis
                </div>
              )}

              <button 
                onClick={handleExportStatsToSheet}
                disabled={isLoading.exportStats}
                className="w-full py-2 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-zinc-950 font-mono font-bold text-xs rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-[0_1px_8px_rgba(16,185,129,0.1)]"
              >
                {isLoading.exportStats ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle className="w-3.5 h-3.5" />
                )}
                Sync VBOS Strategy to Google Sheets
              </button>
            </div>

            {/* Right Col: Active Sheet files list */}
            <div className="border border-zinc-900 bg-zinc-900/10 rounded-lg p-3 space-y-2.5 h-[235px] overflow-y-auto font-mono text-xs">
              <span className="text-[9px] font-bold text-zinc-550 block tracking-widest uppercase mb-1">My Active Spreadsheets</span>
              {sheets.length === 0 ? (
                <div className="text-center py-10 text-zinc-650">No sheet records found.</div>
              ) : (
                sheets.map((sheet) => (
                  <div key={sheet.id} className="p-2.5 bg-zinc-950 border border-zinc-850/80 rounded flex justify-between items-center gap-2">
                    <span className="truncate text-zinc-350">{sheet.name}</span>
                    {sheet.webViewLink && sheet.webViewLink !== "#" && (
                      <a href={sheet.webViewLink} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
