// Google Workspace REST API Integrations & OAuth Helper

export interface GoogleSession {
  accessToken: string;
  expiresAt: number; // timestamp
  userEmail?: string;
  userName?: string;
  userPicture?: string;
}

// Configurable Client ID and OAuth details
// Falls back to a custom client ID or requests user to enter one
const DEFAULT_CLIENT_ID = ""; // Can be set via state or UI settings

export const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/documents"
];

// In-Memory Token Cache (Avoids LocalStorage caching for security compliance, falls back to session-local for experience)
let oauthSession: GoogleSession | null = null;

export const setCachedSession = (session: GoogleSession | null) => {
  oauthSession = session;
  if (session) {
    sessionStorage.setItem("vbos_g_session", JSON.stringify(session));
  } else {
    sessionStorage.removeItem("vbos_g_session");
  }
};

export const getCachedSession = (): GoogleSession | null => {
  if (oauthSession) return oauthSession;
  const saved = sessionStorage.getItem("vbos_g_session");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.expiresAt > Date.now()) {
        oauthSession = parsed;
        return oauthSession;
      }
    } catch (e) {
      // ignore
    }
  }
  return null;
};

/**
 * Initiates the customized Google OAuth Client-Side implicit flow.
 * Opens a popup that handles the Google callback and sends the token back via message event.
 */
export const startGoogleOAuthFlow = (clientId: string): Promise<GoogleSession> => {
  return new Promise((resolve, reject) => {
    const cId = clientId || DEFAULT_CLIENT_ID;
    if (!cId) {
      reject(new Error("Google OAuth Client ID is required. Please set it in Connection Settings."));
      return;
    }

    const redirectUri = window.location.origin; // Redirect back to this applet hosted site
    const state = "vbos_oauth_state_" + Math.random().toString(36).substring(2);

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${encodeURIComponent(cId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent(SCOPES.join(" "))}` +
      `&state=${state}` +
      `&prompt=consent`;

    const width = 550;
    const height = 650;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    const popup = window.open(
      authUrl,
      "VBOS Google Connection Desk",
      `width=${width},height=${height},top=${top},left=${left},status=no,resizable=yes,scrollbars=yes`
    );

    if (!popup) {
      reject(new Error("OAuth Popup blocked by browser. Please enable popups for this site."));
      return;
    }

    // Polling mechanism & message listener
    const messageListener = async (event: MessageEvent) => {
      if (event.origin !== window.origin) return;
      if (event.data?.type === "VBOS_OAUTH_CALLBACK" && event.data?.hash) {
        const hashParams = new URLSearchParams(event.data.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const expiresIn = hashParams.get("expires_in");
        const returnedState = hashParams.get("state");

        if (returnedState !== state) {
          reject(new Error("State verification mismatch. Security hazard flagged."));
          cleanup();
          return;
        }

        if (accessToken) {
          try {
            // Fetch profile info using token
            const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
              headers: { Authorization: `Bearer ${accessToken}` }
            });
            const profile = await profileRes.json();

            const session: GoogleSession = {
              accessToken,
              expiresAt: Date.now() + (parseInt(expiresIn || "3600") * 1000),
              userEmail: profile.email || "developer@vbos.ai",
              userName: profile.name || "Velorex Operator",
              userPicture: profile.picture || ""
            };

            setCachedSession(session);
            resolve(session);
          } catch (err) {
            // fallback session if profile fetch fails
            const session: GoogleSession = {
              accessToken,
              expiresAt: Date.now() + 3600 * 1000,
              userEmail: "developer@vbos.ai",
              userName: "Velorex Operator"
            };
            setCachedSession(session);
            resolve(session);
          }
          cleanup();
        } else {
          reject(new Error("Access token missing in Google Auth redirect callback."));
          cleanup();
        }
      }
    };

    window.addEventListener("message", messageListener);

    // Watch for popup closed by user
    const timer = setInterval(() => {
      if (popup.closed) {
        clearInterval(timer);
        setTimeout(() => {
          // If not resolved/rejected yet
          reject(new Error("Connection flow cancelled by user (popup closed)."));
          window.removeEventListener("message", messageListener);
        }, 800);
      }
    }, 1000);

    const cleanup = () => {
      clearInterval(timer);
      window.removeEventListener("message", messageListener);
      if (popup && !popup.closed) popup.close();
    };
  });
};

/**
 * Handles the OAuth Hash Callback inside the index / app load.
 * Extracts the hash variables and pushes them to the parent window if it's a popup, then closes.
 */
export const handleOAuthRedirectInPopup = () => {
  if (window.opener && window.location.hash) {
    if (window.location.hash.includes("access_token=")) {
      window.opener.postMessage({
        type: "VBOS_OAUTH_CALLBACK",
        hash: window.location.hash
      }, window.location.origin);
      window.close();
    }
  }
};


// ==========================================
// REAL GOOGLE REST API CALLS Implementation
// ==========================================

export interface GmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  date: string;
  bodyText?: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: string;
  end: string;
  meetLink?: string;
}

export interface WorkspaceFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
}

// Gmail REST Calls
export async function listEmails(token: string): Promise<GmailMessage[]> {
  const url = "https://gmail.googleapis.com/v1/users/me/messages?maxResults=10";
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Gmail fetch failed: ${res.statusText}`);
  const data = await res.json();
  if (!data.messages) return [];

  const messages: GmailMessage[] = [];
  // Load top 6 details sequentially or in parallel
  const detailPromises = data.messages.slice(0, 6).map(async (msg: { id: string }) => {
    try {
      const detailRes = await fetch(`https://gmail.googleapis.com/v1/users/me/messages/${msg.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const detail = await detailRes.json();
      
      const headers = detail.payload?.headers || [];
      const subject = headers.find((h: any) => h.name.toLowerCase() === "subject")?.value || "No Subject";
      const from = headers.find((h: any) => h.name.toLowerCase() === "from")?.value || "Unknown Sender";
      const date = headers.find((h: any) => h.name.toLowerCase() === "date")?.value || "No Date";
      
      return {
        id: detail.id,
        threadId: detail.threadId,
        snippet: detail.snippet || "",
        subject,
        from,
        date,
        bodyText: detail.snippet
      };
    } catch {
      return null;
    }
  });

  const results = await Promise.all(detailPromises);
  return results.filter((r): r is GmailMessage => r !== null);
}

export async function sendEmail(token: string, to: string, subject: string, body: string): Promise<boolean> {
  const emailContent = [
    `To: ${to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    body
  ].join('\r\n');

  // Base64 safe URL encoding
  const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const url = "https://gmail.googleapis.com/v1/users/me/messages/send";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ raw: encodedEmail })
  });

  return res.ok;
}

// Calendar Events with Google Meet Room Creation
export async function listCalendarEvents(token: string): Promise<CalendarEvent[]> {
  const now = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(now)}&maxResults=10&orderBy=startTime&singleEvents=true`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Calendar fetch failed: ${res.statusText}`);
  const data = await res.json();
  if (!data.items) return [];

  return data.items.map((item: any) => {
    // Look for google meet conference link
    let meetLink = "";
    if (item.conferenceData?.entryPoints) {
      const videoEntryPoint = item.conferenceData.entryPoints.find((ep: any) => ep.entryPointType === "video");
      if (videoEntryPoint) meetLink = videoEntryPoint.uri;
    } else if (item.hangoutLink) {
      meetLink = item.hangoutLink;
    }

    return {
      id: item.id,
      summary: item.summary || "Scheduled VBOS Event",
      description: item.description || "",
      start: item.start?.dateTime || item.start?.date || "",
      end: item.end?.dateTime || item.end?.date || "",
      meetLink
    };
  });
}

export async function createGoogleMeetEvent(
  token: string, 
  title: string, 
  description: string, 
  dateTimeStr: string, // e.g. "2026-06-08T10:00"
  durationMinutes: number = 30
): Promise<CalendarEvent> {
  // Setup timestamps
  const startDate = new Date(dateTimeStr);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

  const url = "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1";
  
  const payload = {
    summary: title,
    description: description + "\n\nScheduled via VBOS AI Voice Assistant",
    start: {
      dateTime: startDate.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
    },
    end: {
      dateTime: endDate.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
    },
    conferenceData: {
      createRequest: {
        requestId: "vbos_meet_" + Math.random().toString(36).substring(2, 10),
        conferenceSolutionKey: {
          type: "hangoutsMeet"
        }
      }
    }
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Calendar creation failed details:", errText);
    throw new Error(`Calendar event scheduling failed.`);
  }

  const data = await res.json();

  let meetLink = "";
  if (data.conferenceData?.entryPoints) {
    const videoEntryPoint = data.conferenceData.entryPoints.find((ep: any) => ep.entryPointType === "video");
    if (videoEntryPoint) meetLink = videoEntryPoint.uri;
  } else if (data.hangoutLink) {
    meetLink = data.hangoutLink;
  }

  return {
    id: data.id,
    summary: data.summary,
    description: data.description,
    start: data.start?.dateTime || "",
    end: data.end?.dateTime || "",
    meetLink
  };
}

// Docs REST API
export async function createGoogleDoc(token: string, title: string, content: string): Promise<WorkspaceFile> {
  // First, create an empty document
  const url = "https://docs.googleapis.com/v1/documents";
  const createRes = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ title })
  });

  if (!createRes.ok) throw new Error(`Docs creation failed: ${createRes.statusText}`);
  const docData = await createRes.json();
  const documentId = docData.documentId;

  // Next, upload content via batches
  if (content && content.trim()) {
    const updateUrl = `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`;
    await fetch(updateUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              endOfSegmentLocation: {},
              text: content
            }
          }
        ]
      })
    });
  }

  return {
    id: documentId,
    name: title,
    mimeType: "application/vnd.google-apps.document",
    webViewLink: `https://docs.google.com/document/d/${documentId}/edit`
  };
}

// Sheets REST API
export async function createGoogleSheet(token: string, title: string, rows: string[][]): Promise<WorkspaceFile> {
  // Create spreadsheet
  const url = "https://sheets.googleapis.com/v4/spreadsheets";
  const createRes = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      properties: { title }
    })
  });

  if (!createRes.ok) throw new Error(`Google Sheets creation failed: ${createRes.statusText}`);
  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;

  // Populate data using values.update endpoint
  if (rows && rows.length > 0) {
    const range = "Sheet1!A1";
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=RAW`;
    await fetch(updateUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        values: rows
      })
    });
  }

  return {
    id: spreadsheetId,
    name: title,
    mimeType: "application/vnd.google-apps.spreadsheet",
    webViewLink: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`
  };
}


// ==========================================
// HIGH-QUALITY SANDBOX SIMULATOR (FALLBACK)
// ==========================================

export const SIMULATION_EMAILS: GmailMessage[] = [
  {
    id: "m_1",
    threadId: "t_1",
    from: "velorextech@gmail.com",
    subject: "RE: VBOS Integration Proposal & License Audit",
    date: "June 7, 2026, 12:45 PM",
    snippet: "Thanks for sending the VBOS dashboard brief. Ready to connect calendars and check out our new automation models.",
    bodyText: "Thanks for sending the VBOS dashboard brief. Ready to connect calendars and check out our new automation models immediately, especially Google Meet and Sheets sync."
  },
  {
    id: "m_2",
    threadId: "t_2",
    from: "contracts@enterprisebuilders.com",
    subject: "Action Required: Signed retainer agreement for optimization scope",
    date: "June 7, 2026, 9:15 AM",
    snippet: "We completed the contract signature for client provisioning pipelines. Let's schedule the kickoff soon.",
    bodyText: "We completed the contract signature for client provisioning pipelines. Let's schedule the kickoff meeting on Google Meet today."
  },
  {
    id: "m_3",
    threadId: "t_3",
    from: "alert@uptime-status.net",
    subject: "SYSTEM NOTICE: Lead Webhook Active - Make.com integration",
    date: "June 6, 2026, 6:02 PM",
    snippet: "Webhook subscription initialized. Status OK. Lead routing and CRM ingestion is running at 100% throughput.",
    bodyText: "Webhook subscription initialized. Status OK. Lead routing and CRM ingestion is running at 100% throughput."
  },
  {
    id: "m_4",
    threadId: "t_4",
    from: "operations@velorex.ai",
    subject: "Monthly tech stack redundancies and unused license overview",
    date: "June 5, 2026, 2:30 PM",
    snippet: "Found 3 redundant software subscriptions (Trello Premium, redundant Slacks). Potential savings $670/mo active immediately.",
    bodyText: "Found 3 redundant software subscriptions (Trello Premium, redundant Slacks). Potential savings $670/mo active immediately."
  }
];

export const SIMULATION_EVENTS: CalendarEvent[] = [
  {
    id: "e_1",
    summary: "VBOS Client Pipeline Kickoff Session",
    description: "Launch session. Discuss active API integrations and webhook setups.",
    start: new Date(Date.now() + 1 * 3600 * 1000).toISOString(), // 1 hour from now
    end: new Date(Date.now() + 1.5 * 3600 * 1000).toISOString(),
    meetLink: "https://meet.google.com/vbos-kickoff-meet"
  },
  {
    id: "e_2",
    summary: "Weekly Automation Audit Check",
    description: "Assess annual business hours saved milestones.",
    start: new Date(Date.now() + 24 * 3600 * 1000).toISOString(), // Tomorrow
    end: new Date(Date.now() + 24.5 * 3600 * 1000).toISOString(),
    meetLink: "https://meet.google.com/vbos-weekly-audits"
  }
];

export const SIMULATION_FILES = {
  docs: [
    { id: "fd_1", name: "VBOS Scaling Strategy SOP", mimeType: "application/vnd.google-apps.document", webViewLink: "#" },
    { id: "fd_2", name: "Client Lead Routing Integration Plan", mimeType: "application/vnd.google-apps.document", webViewLink: "#" }
  ],
  sheets: [
    { id: "fs_1", name: "Company Simulation Metrics Trend export", mimeType: "application/vnd.google-apps.spreadsheet", webViewLink: "#" },
    { id: "fs_2", name: "Tech Stack Subscriptions Optimization Sheet", mimeType: "application/vnd.google-apps.spreadsheet", webViewLink: "#" }
  ]
};
