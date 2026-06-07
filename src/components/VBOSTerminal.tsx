import React, { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  Sparkles, 
  Clock, 
  RotateCcw, 
  Activity, 
  Loader2, 
  Calendar, 
  Mail, 
  FileText, 
  FileSpreadsheet, 
  Trash2,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  User
} from "lucide-react";
import { GoogleSession, getCachedSession, createGoogleMeetEvent, sendEmail, createGoogleDoc, createGoogleSheet } from "../lib/googleApi";
import { VBOSAnalysis } from "../types";

interface ChatItem {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  action?: {
    type: string;
    status: "idle" | "running" | "completed" | "failed";
    details?: string;
    params?: any;
  };
}

interface VBOSTerminalProps {
  analysis: VBOSAnalysis | null;
  activeAgent: string;
}

export default function VBOSTerminal({ analysis, activeAgent }: VBOSTerminalProps) {
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: "init",
      role: "model",
      content: "VBOS Intelligence Core Activated. Speak or ask me to organize your workspace, compose emails, draft Docs, schedule Google Meet calls, or compile spreadsheet indexes.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [systemLogs, setSystemLogs] = useState<string[]>(["Core booted.", "Voice synthesis initialized."]);
  const [micError, setMicError] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSpeakingRef = useRef<boolean>(false);

  // Web Speech API Voice synthesis setup
  const speakText = (text: string) => {
    if (!isSpeakingEnabled) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 0.95; // professional, balanced pitch
      
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(v => v.lang.startsWith("en")) || voices[0];
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => { isSpeakingRef.current = true; };
      utterance.onend = () => { isSpeakingRef.current = false; };
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error:", e);
    }
  };

  // Web Speech API Recognition Setup
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        addLog("Voice pickup loop active. Speak now...");
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setIsListening(false);
        let errorMsg = "Voice capture interrupted.";
        
        if (e.error === "not-allowed") {
          errorMsg = "Mic blocked. Click 'Open in New Tab' at top right to bypass iframe security!";
          setMicError(true);
        } else if (e.error === "no-speech") {
          errorMsg = "No speech detected. Please speak closer to your mic.";
        } else if (e.error === "audio-capture") {
          errorMsg = "No microphone hardware found or driver error.";
        } else if (e.error === "network") {
          errorMsg = "Network error occurred during speech decoding.";
        } else if (e.error) {
          errorMsg = `Speech capture error: ${e.error}`;
        }
        addLog(errorMsg);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && transcript.trim()) {
          setInputText(transcript);
          addLog(`Voice decoded: "${transcript}"`);
          handleSubmitMessage(transcript);
        }
      };

      setRecognition(rec);
    } else {
      addLog("Speech recognition not natively supported in this browser.");
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      alert("Voice speech input is not supported in this browser tab. Please type your query in the terminal input.");
      return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      setMicError(false);
      window.speechSynthesis.cancel(); // Mute assistant before listening to prevent loopback
      recognition.start();
    }
  };

  const handleMuteToggle = () => {
    setIsSpeakingEnabled(!isSpeakingEnabled);
    if (isSpeakingEnabled) {
      window.speechSynthesis.cancel();
      addLog("Voice feedback muted.");
    } else {
      addLog("Voice feedback active.");
    }
  };

  const addLog = (text: string) => {
    setSystemLogs(prev => [text, ...prev].slice(0, 5));
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmitMessage = async (textToSend?: string) => {
    const prompt = textToSend || inputText;
    if (!prompt.trim() || isLoading) return;

    if (!textToSend) setInputText("");

    // Add user chat
    const userMsg: ChatItem = {
      id: "u_" + Date.now(),
      role: "user",
      content: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      addLog("Analyzing workspace query...");
      
      // Call secure `/api/vbos/assistant` backend
      const response = await fetch("/api/vbos/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userMessage: prompt,
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
          activeAgent,
          currentTime: new Date().toISOString()
        })
      });

      if (!response.ok) throw new Error("Assistant response failure.");

      const payload = await response.json();
      if (payload.success && payload.data) {
        const assistantResult = payload.data;
        const respText = assistantResult.responseText;

        // Form assistant message
        const assistantMsgId = "a_" + Date.now();
        const assistantMsg: ChatItem = {
          id: assistantMsgId,
          role: "model",
          content: respText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        // If there's an action detect, add to message structure
        const gAction = assistantResult.googleAction;
        if (gAction && gAction.actionType !== "general") {
          assistantMsg.action = {
            type: gAction.actionType,
            status: "idle",
            params: gAction.parameters || {}
          };
        }

        setMessages(prev => [...prev, assistantMsg]);
        addLog("Response compiled.");
        speakText(respText);

        // Auto trigger the action inside 1.5 seconds for incredible feel!
        if (assistantMsg.action) {
          setTimeout(() => {
            executeGoogleAction(assistantMsgId, assistantMsg.action!);
          }, 1500);
        }
      } else {
        throw new Error("Empty assistant payload.");
      }
    } catch (err: any) {
      console.error(err);
      addLog("Error compiling assistant reply.");
      setMessages(prev => [
        ...prev,
        {
          id: "err_" + Date.now(),
          role: "model",
          content: "I ran into a telemetry mismatch process connection error, but I am still listening. How can I optimize your spreadsheets today?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Automates client-side Google workspace actual interactions
  const executeGoogleAction = async (msgId: string, action: NonNullable<ChatItem["action"]>) => {
    // Update state to running
    setMessages(prev => prev.map(m => {
      if (m.id === msgId && m.action) {
        return { ...m, action: { ...m.action, status: "running" } };
      }
      return m;
    }));

    addLog(`Executing action: ${action.type}...`);
    const session = getCachedSession();

    try {
      let isSim = !session;
      let details = "";

      switch (action.type) {
        case "calendar_schedule": {
          const params = action.params || {};
          const title = params.title || "Strategical Sync Session";
          const desc = params.description || "Compiled via VBOS Voice Assist";
          const time = params.dateTime || new Date(Date.now() + 24 * 3600000).toISOString().substring(0, 16);
          const dur = params.duration || 30;

          if (isSim) {
            details = `[SANDBOX] scheduled event "${title}" for ${new Date(time).toLocaleString()} with Google Meet link: https://meet.google.com/vb-sim-xox`;
          } else if (session) {
            const ev = await createGoogleMeetEvent(session.accessToken, title, desc, time, dur);
            details = `Scheduled event "${title}". Google Meet URL: ${ev.meetLink}`;
          }
          break;
        }

        case "gmail_send": {
          const params = action.params || {};
          const toAddress = params.to || "velorextech@gmail.com";
          const subject = params.subject || "Automation Blueprints Update";
          const body = params.body || "Blueprints attached.";

          if (isSim) {
            details = `[SANDBOX] Dispatched outbound email to <${toAddress}>. Drafted successfully.`;
          } else if (session) {
            await sendEmail(session.accessToken, toAddress, subject, body);
            details = `Gmail dispatched. Target: ${toAddress}`;
          }
          break;
        }

        case "docs_create": {
          const params = action.params || {};
          const title = params.title || "VBOS Growth Plan Doc";
          const body = params.content || "# Strategy Documentation";

          if (isSim) {
            details = `[SANDBOX] Drafted doc template titled: "${title}".`;
          } else if (session) {
            const doc = await createGoogleDoc(session.accessToken, title, body);
            details = `Google doc created! Open here: ${doc.webViewLink}`;
          }
          break;
        }

        case "sheets_export": {
          const title = "VBOS Performance Matrix Export";
          const rows = [
            ["MONTH", "BASELINE REVENUE", "PROJECTED REVENUE", "BASELINE COSTS", "PROJECTED COSTS"],
          ];
          if (analysis) {
            analysis.simulationMetrics.forEach(item => {
              rows.push([item.month, "$" + item.revenueBaseline, "$" + item.revenueProjected, "$" + item.costsBaseline, "$" + item.costsProjected]);
            });
          } else {
            rows.push(["Month 1", "$10,000", "$10,000", "$8,000", "$8,000"]);
          }

          if (isSim) {
            details = `[SANDBOX] Sync simulation stats metrics onto Google Sheet template.`;
          } else if (session) {
            const sheet = await createGoogleSheet(session.accessToken, title, rows);
            details = `Google Sheet created and synced. Location: ${sheet.name}`;
          }
          break;
        }

        default:
          details = "Action parsed. Awaiting Workspace sync module for rendering.";
      }

      // Update message state on success
      setMessages(prev => prev.map(m => {
        if (m.id === msgId && m.action) {
          return { ...m, action: { ...m.action, status: "completed", details } };
        }
        return m;
      }));
      addLog("Action execution succeeded.");
      speakText(`Operation executed successfully.`);

    } catch (err: any) {
      console.error(err);
      setMessages(prev => prev.map(m => {
        if (m.id === msgId && m.action) {
          return { ...m, action: { ...m.action, status: "failed", details: err.message || "Execution timeout." } };
        }
        return m;
      }));
      addLog("Action execution failed.");
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case "calendar_schedule": return <Calendar className="w-4 h-4 text-emerald-400" />;
      case "gmail_send": return <Mail className="w-4 h-4 text-blue-400" />;
      case "docs_create": return <FileText className="w-4 h-4 text-purple-400" />;
      case "sheets_export": return <FileSpreadsheet className="w-4 h-4 text-teal-400" />;
      default: return <Sparkles className="w-4 h-4 text-zinc-400" />;
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 p-1 h-full font-mono text-xs" id="vbos-terminal">
      
      {/* 1. Scientific Interactive Terminal (3/4 of horizontal layout) */}
      <div className="xl:col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl flex flex-col h-[610px] justify-between overflow-hidden shadow-2xl relative">
        
        {/* Terminal Header Bar */}
        <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex justify-between items-center select-none">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
            <div>
              <span className="font-mono text-[11px] font-bold text-zinc-200 uppercase tracking-widest block">AI VOX CENTRAL</span>
              <span className="text-[8px] text-zinc-550 block font-mono">MODEL ASSISTANT: MERCURY FLASH</span>
            </div>
          </div>

          <div className="flex gap-2.5">
            {/* Audio Feedback state controls */}
            <button 
              onClick={handleMuteToggle}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                isSpeakingEnabled 
                  ? "bg-zinc-900 border-zinc-850 text-emerald-400 hover:text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.05)]" 
                  : "bg-zinc-950 border-zinc-900 text-zinc-650 hover:text-zinc-550"
              }`}
              title={isSpeakingEnabled ? "Mute Voice Feedback" : "Unmute Voice Feedback"}
            >
              {isSpeakingEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            
            <button 
              onClick={() => setMessages([
                {
                  id: "init",
                  role: "model",
                  content: "System reboot. I'm connected. Ask me to read your emails, schedule Google Meets, or sync performance calculations.",
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ])}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              title="Clear Terminal history"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat log displays with floating wave visualizer */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-gradient-to-b from-zinc-950 to-zinc-[98%] custom-scrollbar">
          
          {micError && (
            <div className="p-3.5 rounded-lg border border-amber-500/20 bg-amber-500/5 text-amber-400 text-[10px] space-y-1.5 leading-relaxed tracking-wide font-sans animate-fade-in">
              <div className="flex items-center gap-1.5 font-bold font-mono text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>MICROPHONE API BOUNDARY WARNING</span>
              </div>
              <p>
                Speech capturing is strictly restricted inside <strong>browser iframe sandboxes</strong> by modern browser privacy protocols.
              </p>
              <p className="text-zinc-300">
                To activate real interactive voice recognition, please click on the <strong>Open in New Tab</strong> icon matching your browser/preview coordinates at the top-right of your workspace. Under native SSL, your browser will prompt you to authorize microphone permission.
              </p>
            </div>
          )}

          {messages.map((item) => (
            <div 
              key={item.id} 
              className={`flex items-start gap-3.5 max-w-[85%] animate-fade-in ${
                item.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div className={`p-2.5 rounded-lg border shrink-0 text-center uppercase text-[8px] font-bold ${
                item.role === 'user' 
                  ? "bg-zinc-900 border-zinc-800 text-zinc-300" 
                  : "bg-zinc-950 border-emerald-950/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.02)]"
              }`}>
                {item.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className="space-y-1">
                <div className={`p-4 rounded-xl text-xs font-mono leading-relaxed leading-relaxed ${
                  item.role === 'user'
                    ? "bg-zinc-900 text-zinc-200 border border-zinc-850"
                    : "bg-zinc-950 border border-zinc-900 text-zinc-300"
                }`}>
                  <p className="whitespace-pre-wrap">{item.content}</p>

                  {/* Operational Action Feedback card inside assistant reply */}
                  {item.action && (
                    <div className="mt-4 p-3 rounded-lg border bg-zinc-950 border-zinc-900 relative space-y-2.5 animate-pulse">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-zinc-200 tracking-wider">
                          {getActionIcon(item.action.type)}
                          <span>ACTION DETECTED: {item.action.type.replace("_", " ")}</span>
                        </div>
                        <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                          item.action.status === 'running' 
                            ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" 
                            : item.action.status === 'completed'
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : item.action.status === 'failed'
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : "bg-zinc-850 text-zinc-400 font-normal"
                        }`}>
                          {item.action.status}
                        </span>
                      </div>

                      {/* Display Action Status descriptions */}
                      {item.action.status === 'idle' && (
                        <p className="text-[10px] text-zinc-650">Bootstrapping automation pipeline trigger...</p>
                      )}
                      
                      {item.action.status === 'running' && (
                        <div className="flex items-center gap-1.5 text-[10px] text-amber-400">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Contacting API service points...</span>
                        </div>
                      )}

                      {item.action.status === 'completed' && (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="font-bold">Sync Completed Successfully</span>
                          </div>
                          {item.action.details && (
                            <p className="text-[10px] text-zinc-450 leading-relaxed bg-zinc-900/60 p-2 border border-zinc-850 rounded font-sans leading-normal">
                              {item.action.details}
                            </p>
                          )}
                        </div>
                      )}

                      {item.action.status === 'failed' && (
                        <div className="flex items-center gap-1.5 text-[10px] text-red-400">
                          <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <span>API Timeout: {item.action.details}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                <span className="text-[8px] text-zinc-600 block pl-1">{item.timestamp}</span>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-4 max-w-[80%] mr-auto animate-pulse">
              <div className="p-2 rounded-lg border shrink-0 bg-zinc-950 border-emerald-950/30 text-emerald-400">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-xl font-mono text-zinc-550 border border-zinc-900 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Mercury-Flash compiling logic...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic Voice Interactive indicator / Waves graph */}
        {isListening && (
          <div className="absolute inset-x-0 bottom-16 bg-zinc-950/95 border-y border-emerald-500/20 py-2.5 flex flex-col items-center justify-center gap-1 animate-fade-in text-center shadow-lg">
            <span className="text-[9px] text-emerald-400 font-bold tracking-widest uppercase">AUDIO STREAM ACTIVE</span>
            <div className="flex items-center gap-1 h-6">
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_100ms]" style={{ height: '30%' }} />
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_200ms]" style={{ height: '80%' }} />
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_300ms]" style={{ height: '50%' }} />
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_100ms]" style={{ height: '90%' }} />
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_400ms]" style={{ height: '40%' }} />
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_200ms]" style={{ height: '70%' }} />
              <span className="w-1.5 bg-emerald-400 rounded animate-[bounce_0.6s_infinite_300ms]" style={{ height: '20%' }} />
            </div>
            <span className="text-[8px] text-zinc-500 font-mono mt-0.5">Mute Assistant toggle option below: Speech Recognition ends on silent pause</span>
          </div>
        )}

        {/* Input submission deck */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-900 flex items-center gap-3">
          {/* Glowing Speak button */}
          <button 
            onClick={toggleListening}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer relative shrink-0 ${
              isListening
                ? "bg-red-500/10 border-red-500 text-red-500 shadow-[0_0_12px_rgba(239,68,68,0.2)] animate-pulse"
                : "bg-zinc-900 border-zinc-800 text-emerald-400 hover:text-emerald-300 hover:border-zinc-700 shadow-[0_1px_8px_rgba(16,185,129,0.02)]"
            }`}
            title={isListening ? "Stop Voice Input" : "Tap to Speak (Voice Assistant)"}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isListening && <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full bg-red-400 animate-ping" />}
          </button>

          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmitMessage();
            }}
            placeholder="Talk to VBOS console... (e.g., 'Schedule operations meeting tomorrow 2pm')"
            className="flex-1 bg-zinc-900 border border-zinc-850 p-3 text-xs font-mono rounded-lg focus:outline-none focus:border-zinc-750 text-zinc-200"
          />

          <button 
            onClick={() => handleSubmitMessage()}
            disabled={!inputText.trim() || isLoading}
            className="p-3.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl transition-all font-mono font-bold text-xs disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* 2. Side Console diagnostics list & recommendations (1/4 of layout) */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between h-[610px] col-span-1 select-none">
        <div className="space-y-4">
          <div className="pb-3 border-b border-zinc-900">
            <span className="text-[9px] font-bold text-zinc-500 tracking-widest block uppercase mb-1">Diagnosing logs</span>
            <h3 className="text-[11px] font-bold text-zinc-200">Terminal Process Status</h3>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto">
            {systemLogs.map((log, idx) => (
              <div key={idx} className="flex gap-2 text-[9px] leading-normal p-1.5 bg-zinc-900/40 border border-zinc-900 rounded select-text">
                <span className="text-emerald-500 font-bold shrink-0">●</span>
                <span className="text-zinc-400 font-mono tracking-tight">{log}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-zinc-900 space-y-2.5">
            <span className="text-[9px] font-bold text-zinc-500 tracking-widest block uppercase">Voice Command Ideas:</span>
            
            <div className="space-y-2">
              <button 
                onClick={() => {
                  setInputText("Read my mailbox emails");
                  addLog("Prompt suggestion tapped: Read emails.");
                }}
                className="w-full text-left p-2.5 rounded bg-zinc-900 hover:bg-zinc-850 hover:text-zinc-200 border border-zinc-850 block transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-[9px] font-bold text-zinc-300">Auditing inbox emails</span>
                </div>
                <p className="text-[9px] text-zinc-500 group-hover:text-zinc-400 font-sans leading-relaxed">"Read my inbox emails and highlight bottlenecks"</p>
              </button>

              <button 
                onClick={() => {
                  setInputText("Schedule Google Meet review tomorrow at 10 AM");
                  addLog("Prompt suggestion tapped: Schedule review.");
                }}
                className="w-full text-left p-2.5 rounded bg-zinc-900 hover:bg-zinc-850 hover:text-zinc-200 border border-zinc-850 block transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[9px] font-bold text-zinc-300">Schedule Meet session</span>
                </div>
                <p className="text-[9px] text-zinc-500 group-hover:text-zinc-400 font-sans leading-relaxed">"Schedule Google Meet review tomorrow at 10 AM"</p>
              </button>

              <button 
                onClick={() => {
                  setInputText("Write doc about lead ingestion workflow");
                  addLog("Prompt suggestion tapped: Create doc.");
                }}
                className="w-full text-left p-2.5 rounded bg-zinc-900 hover:bg-zinc-850 hover:text-zinc-200 border border-zinc-850 block transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-[9px] font-bold text-zinc-300">Compile operational Doc</span>
                </div>
                <p className="text-[9px] text-zinc-500 group-hover:text-zinc-400 font-sans leading-relaxed">"Write a Google Doc outlining lead integration blueprints"</p>
              </button>
            </div>
          </div>
        </div>

        <div className="p-3 bg-zinc-900 border border-zinc-850 rounded-lg text-[9px] text-zinc-500 font-sans leading-normal">
          <div className="flex items-center gap-1 text-emerald-400 font-bold font-mono text-[10px] uppercase mb-1">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>Interactive Auto-Trigger</span>
          </div>
          The AI Assistant synthesizes action parameters under sandbox or live REST. Action executions are completed synchronously, giving you immediate control.
        </div>
      </div>

    </div>
  );
}
