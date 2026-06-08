import { useState, useEffect, useRef } from "react";

const SERVICES = [
  {
    id: "water",
    icon: "💧",
    label: "Water Damage",
    color: "#0ea5e9",
    desc: "Flooding, burst pipes, leaks, sewage backup",
    urgency: "Emergency 24/7",
  },
  {
    id: "fire",
    icon: "🔥",
    label: "Fire & Smoke",
    color: "#f97316",
    desc: "Fire damage, smoke odor, soot removal",
    urgency: "Emergency 24/7",
  },
  {
    id: "mold",
    icon: "🍃",
    label: "Mold Remediation",
    color: "#22c55e",
    desc: "Mold inspection, removal, prevention",
    urgency: "Same-Day Assessment",
  },
];

const LEAD_PRICE = { water: 125, fire: 150, mold: 85 };

const MOCK_LEADS = [
  { id: 1, service: "water", name: "J. Martinez", city: "Phoenix, AZ", time: "8 min ago", urgent: true, status: "new" },
  { id: 2, service: "fire", name: "S. Thompson", city: "Dallas, TX", time: "22 min ago", urgent: true, status: "new" },
  { id: 3, service: "mold", name: "R. Johnson", city: "Miami, FL", time: "1 hr ago", urgent: false, status: "available" },
  { id: 4, service: "water", name: "K. Williams", city: "Atlanta, GA", time: "2 hr ago", urgent: false, status: "available" },
  { id: 5, service: "fire", name: "D. Chen", city: "Houston, TX", time: "3 hr ago", urgent: false, status: "sold" },
  { id: 6, service: "mold", name: "P. Garcia", city: "Orlando, FL", time: "5 hr ago", urgent: false, status: "sold" },
];

const VENDOR_EMAILS = [
  { id: 1, to: "aquarescue@vendor.com", subject: "🔥 NEW Water Lead – Phoenix AZ – $125", status: "sent", time: "8 min ago" },
  { id: 2, to: "firemaster@vendor.com", subject: "🔥 NEW Fire Lead – Dallas TX – $150", status: "sent", time: "22 min ago" },
  { id: 3, to: "moldpro@vendor.com", subject: "New Mold Lead – Miami FL – $85", status: "delivered", time: "1 hr ago" },
  { id: 4, to: "allrestore@vendor.com", subject: "New Water Lead – Atlanta GA – $125", status: "opened", time: "2 hr ago" },
];

const STATS = [
  { label: "Today's Revenue", value: "$712", sub: "+8% vs yesterday", color: "#22c55e" },
  { label: "Leads Generated", value: "14", sub: "6 sold · 8 available", color: "#0ea5e9" },
  { label: "Active Vendors", value: "23", sub: "3 new this week", color: "#a78bfa" },
  { label: "Avg Lead Price", value: "$118", sub: "Water · Fire · Mold", color: "#f97316" },
];

// ── AI Chat helper ──────────────────────────────────────────────
async function askClaude(messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `You are an AI assistant for 1212 Marketing, a restoration lead generation company. 
You help the business owner automate their operations: managing leads (water damage, fire/smoke, mold), 
selling leads to vendors, sending outreach emails, and growing the business. 
Be concise, practical, and action-oriented. When asked to draft emails, write them. 
When asked for vendor outreach scripts, provide them. When asked for Google Ads advice, give specific copy.`,
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.map((b) => b.text || "").join("") || "Sorry, I couldn't process that.";
}

// ── Shared styles ───────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --surface: #111118;
    --surface2: #18181f;
    --border: #ffffff12;
    --text: #f0f0f5;
    --muted: #8888a0;
    --water: #0ea5e9;
    --fire: #f97316;
    --mold: #22c55e;
    --accent: #7c3aed;
    --accent2: #a78bfa;
  }

  body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }

  .app { display: flex; min-height: 100vh; }

  /* SIDEBAR */
  .sidebar {
    width: 220px; min-width: 220px; background: var(--surface);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    padding: 24px 0; position: sticky; top: 0; height: 100vh;
  }
  .logo { padding: 0 20px 28px; }
  .logo-badge {
    font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px;
    background: linear-gradient(135deg, #7c3aed, #a78bfa);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    line-height: 1;
  }
  .logo-sub { font-size: 10px; letter-spacing: 3px; color: var(--muted); text-transform: uppercase; margin-top: 2px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 11px 20px;
    cursor: pointer; font-size: 14px; font-weight: 500; color: var(--muted);
    transition: all .2s; border-left: 2px solid transparent; margin: 1px 0;
  }
  .nav-item:hover { color: var(--text); background: var(--surface2); }
  .nav-item.active { color: var(--accent2); border-left-color: var(--accent2); background: #7c3aed14; }
  .nav-icon { font-size: 16px; }
  .sidebar-footer { margin-top: auto; padding: 20px; border-top: 1px solid var(--border); }
  .ai-badge {
    background: linear-gradient(135deg, #7c3aed22, #a78bfa11);
    border: 1px solid #7c3aed44; border-radius: 8px; padding: 10px 12px;
    font-size: 11px; color: var(--accent2); font-weight: 600;
    display: flex; align-items: center; gap: 6px;
  }
  .pulse { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.3)} }

  /* MAIN */
  .main { flex: 1; overflow-y: auto; }
  .page { padding: 32px 36px; max-width: 1100px; animation: fadeIn .3s ease; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  .page-header { margin-bottom: 28px; }
  .page-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 26px; }
  .page-sub { color: var(--muted); font-size: 14px; margin-top: 4px; }

  /* STATS GRID */
  .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 20px; position: relative; overflow: hidden;
  }
  .stat-card::before {
    content:''; position:absolute; top:0; left:0; right:0; height:2px;
    background: var(--c, #7c3aed);
  }
  .stat-value { font-family:'Syne',sans-serif; font-size:28px; font-weight:800; }
  .stat-label { font-size:12px; color:var(--muted); margin-bottom:6px; text-transform:uppercase; letter-spacing:.5px; }
  .stat-sub { font-size:12px; color:var(--muted); margin-top:4px; }

  /* CARDS */
  .card { background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:22px; margin-bottom:20px; }
  .card-title { font-family:'Syne',sans-serif; font-size:15px; font-weight:700; margin-bottom:16px; display:flex; align-items:center; gap:8px; }

  /* LEADS TABLE */
  .lead-row {
    display:flex; align-items:center; gap:12px; padding:12px 0;
    border-bottom:1px solid var(--border); font-size:14px;
  }
  .lead-row:last-child { border-bottom:none; }
  .lead-service-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
  .lead-name { font-weight:600; flex:1; }
  .lead-city { color:var(--muted); flex:1; }
  .lead-time { color:var(--muted); font-size:12px; }
  .lead-price { font-weight:700; font-family:'Syne',sans-serif; }
  .badge {
    font-size:10px; font-weight:700; padding:3px 8px; border-radius:20px;
    text-transform:uppercase; letter-spacing:.5px;
  }
  .badge-new { background:#0ea5e920; color:#0ea5e9; }
  .badge-urgent { background:#ef444420; color:#ef4444; }
  .badge-available { background:#22c55e20; color:#22c55e; }
  .badge-sold { background:#ffffff10; color:var(--muted); }

  /* EMAIL LOG */
  .email-row {
    display:flex; align-items:center; gap:12px; padding:11px 0;
    border-bottom:1px solid var(--border); font-size:13px;
  }
  .email-row:last-child{border-bottom:none;}
  .email-to { color:var(--muted); flex:0 0 180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .email-subject { flex:1; }
  .email-status-sent { color:#0ea5e9; font-size:11px; font-weight:600; }
  .email-status-delivered { color:#a78bfa; font-size:11px; font-weight:600; }
  .email-status-opened { color:#22c55e; font-size:11px; font-weight:600; }
  .email-time { color:var(--muted); font-size:11px; }

  /* LEAD FORM */
  .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
  .form-full { grid-column:1/-1; }
  label { display:block; font-size:12px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.5px; margin-bottom:5px; }
  input, select, textarea {
    width:100%; background:var(--surface2); border:1px solid var(--border); border-radius:8px;
    padding:10px 12px; color:var(--text); font-family:'DM Sans',sans-serif; font-size:14px;
    outline:none; transition:border .2s;
  }
  input:focus, select:focus, textarea:focus { border-color:#7c3aed88; }
  textarea { resize:vertical; min-height:80px; }
  select option { background:#18181f; }

  /* BUTTONS */
  .btn {
    padding:10px 20px; border-radius:8px; font-weight:600; font-size:14px;
    cursor:pointer; border:none; transition:all .2s; font-family:'DM Sans',sans-serif;
  }
  .btn-primary { background:linear-gradient(135deg,#7c3aed,#6d28d9); color:#fff; }
  .btn-primary:hover { background:linear-gradient(135deg,#8b5cf6,#7c3aed); transform:translateY(-1px); }
  .btn-outline { background:transparent; border:1px solid var(--border); color:var(--text); }
  .btn-outline:hover { border-color:#7c3aed88; color:var(--accent2); }
  .btn-sm { padding:6px 12px; font-size:12px; }
  .btn-green { background:#22c55e; color:#fff; }
  .btn-green:hover { background:#16a34a; }

  /* SERVICE CARDS */
  .service-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:28px; }
  .service-card {
    background:var(--surface); border:1px solid var(--border); border-radius:14px;
    padding:22px; cursor:pointer; transition:all .2s; position:relative; overflow:hidden;
  }
  .service-card:hover { border-color:#7c3aed44; transform:translateY(-2px); }
  .service-card.selected { border-color:var(--sc,#7c3aed); background:var(--sc-bg,#7c3aed11); }
  .service-icon { font-size:32px; margin-bottom:12px; }
  .service-name { font-family:'Syne',sans-serif; font-weight:700; font-size:16px; }
  .service-desc { font-size:13px; color:var(--muted); margin-top:4px; }
  .service-price { font-family:'Syne',sans-serif; font-size:20px; font-weight:800; margin-top:10px; }
  .service-urgency { font-size:11px; font-weight:600; margin-top:4px; opacity:.8; }

  /* AI CHAT */
  .chat-container {
    background:var(--surface); border:1px solid var(--border); border-radius:14px;
    display:flex; flex-direction:column; height:520px;
  }
  .chat-header {
    padding:16px 20px; border-bottom:1px solid var(--border);
    display:flex; align-items:center; gap:10px;
  }
  .chat-messages { flex:1; overflow-y:auto; padding:20px; display:flex; flex-direction:column; gap:14px; }
  .msg { max-width:82%; }
  .msg-user { align-self:flex-end; }
  .msg-ai { align-self:flex-start; }
  .msg-bubble {
    padding:12px 16px; border-radius:12px; font-size:14px; line-height:1.6;
    white-space:pre-wrap;
  }
  .msg-user .msg-bubble { background:linear-gradient(135deg,#7c3aed,#6d28d9); color:#fff; border-bottom-right-radius:3px; }
  .msg-ai .msg-bubble { background:var(--surface2); border:1px solid var(--border); border-bottom-left-radius:3px; }
  .msg-label { font-size:11px; color:var(--muted); margin-bottom:4px; font-weight:600; text-transform:uppercase; letter-spacing:.5px; }
  .msg-user .msg-label { text-align:right; }
  .chat-input-row {
    padding:16px 20px; border-top:1px solid var(--border);
    display:flex; gap:10px; align-items:flex-end;
  }
  .chat-input {
    flex:1; background:var(--surface2); border:1px solid var(--border); border-radius:10px;
    padding:10px 14px; color:var(--text); font-size:14px; font-family:'DM Sans',sans-serif;
    resize:none; min-height:42px; max-height:120px; outline:none; transition:border .2s;
  }
  .chat-input:focus { border-color:#7c3aed88; }
  .typing { display:flex; gap:4px; padding:12px 16px; align-items:center; }
  .typing span { width:6px; height:6px; border-radius:50%; background:var(--muted); animation:blink 1.2s infinite; }
  .typing span:nth-child(2){animation-delay:.2s}
  .typing span:nth-child(3){animation-delay:.4s}
  @keyframes blink{0%,80%,100%{opacity:.3}40%{opacity:1}}

  /* VENDOR PAGE */
  .vendor-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  .vendor-card { background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:18px; }
  .vendor-name { font-family:'Syne',sans-serif; font-weight:700; font-size:15px; }
  .vendor-meta { font-size:12px; color:var(--muted); margin-top:3px; }
  .vendor-stats { display:flex; gap:16px; margin-top:12px; }
  .vendor-stat-val { font-weight:700; font-size:15px; }
  .vendor-stat-lab { font-size:11px; color:var(--muted); }

  /* QUICK ACTIONS */
  .quick-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:24px; }
  .quick-btn {
    background:var(--surface); border:1px solid var(--border); border-radius:12px;
    padding:16px; cursor:pointer; text-align:center; transition:all .2s;
    font-family:'DM Sans',sans-serif;
  }
  .quick-btn:hover { border-color:#7c3aed44; background:var(--surface2); transform:translateY(-1px); }
  .quick-icon { font-size:22px; margin-bottom:6px; }
  .quick-label { font-size:12px; font-weight:600; color:var(--text); }
  .quick-sub { font-size:11px; color:var(--muted); margin-top:2px; }

  /* SCROLLBAR */
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#ffffff20; border-radius:2px; }

  /* REVENUE CHART BARS */
  .rev-bars { display:flex; align-items:flex-end; gap:6px; height:80px; margin-top:12px; }
  .rev-bar { flex:1; border-radius:4px 4px 0 0; background:linear-gradient(to top,#7c3aed,#a78bfa); opacity:.7; transition:opacity .2s; }
  .rev-bar:hover{opacity:1;}
  .rev-labels { display:flex; gap:6px; margin-top:4px; }
  .rev-label { flex:1; text-align:center; font-size:10px; color:var(--muted); }

  .success-toast {
    position:fixed; bottom:24px; right:24px; background:#22c55e; color:#fff;
    padding:12px 20px; border-radius:10px; font-weight:600; font-size:14px;
    animation:slideUp .3s ease; z-index:999;
  }
  @keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px;}
  @media(max-width:900px){
    .stats-grid{grid-template-columns:1fr 1fr;}
    .service-grid{grid-template-columns:1fr;}
    .two-col{grid-template-columns:1fr;}
    .vendor-grid{grid-template-columns:1fr;}
    .sidebar{width:180px;min-width:180px;}
  }
`;

const NAV = [
  { id: "dashboard", icon: "📊", label: "Dashboard" },
  { id: "leads", icon: "⚡", label: "Live Leads" },
  { id: "submit", icon: "📋", label: "New Lead Form" },
  { id: "vendors", icon: "🤝", label: "Vendors" },
  { id: "emails", icon: "📨", label: "Auto Emails" },
  { id: "ai", icon: "🤖", label: "AI Assistant" },
  { id: "setup", icon: "⚙️", label: "Setup Guide" },
];

const REV_DATA = [380, 520, 490, 610, 580, 712];
const REV_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Today"];
const maxRev = Math.max(...REV_DATA);

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <Sidebar tab={tab} setTab={setTab} />
        <main className="main">
          {tab === "dashboard" && <Dashboard setTab={setTab} />}
          {tab === "leads" && <Leads showToast={showToast} />}
          {tab === "submit" && <SubmitLead showToast={showToast} />}
          {tab === "vendors" && <Vendors showToast={showToast} />}
          {tab === "emails" && <Emails />}
          {tab === "ai" && <AIAssistant />}
          {tab === "setup" && <Setup />}
        </main>
      </div>
      {toast && <div className="success-toast">✓ {toast}</div>}
    </>
  );
}

function Sidebar({ tab, setTab }) {
  return (
    <nav className="sidebar">
      <div className="logo">
        <div className="logo-badge">1212</div>
        <div className="logo-sub">Marketing</div>
      </div>
      {NAV.map((n) => (
        <div key={n.id} className={`nav-item${tab === n.id ? " active" : ""}`} onClick={() => setTab(n.id)}>
          <span className="nav-icon">{n.icon}</span> {n.label}
        </div>
      ))}
      <div className="sidebar-footer">
        <div className="ai-badge"><div className="pulse" /> AI Active</div>
      </div>
    </nav>
  );
}

function Dashboard({ setTab }) {
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Good morning, 1212 Marketing 👋</div>
        <div className="page-sub">Your automated lead engine is running. Here's today's snapshot.</div>
      </div>

      <div className="stats-grid">
        {STATS.map((s) => (
          <div key={s.label} className="stat-card" style={{ "--c": s.color }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="quick-grid">
        {[
          { icon: "⚡", label: "View Live Leads", sub: "8 available now", id: "leads" },
          { icon: "🤖", label: "Ask AI Assistant", sub: "Draft emails, get tips", id: "ai" },
          { icon: "📋", label: "Submit New Lead", sub: "Manual entry", id: "submit" },
        ].map((q) => (
          <div key={q.id} className="quick-btn" onClick={() => setTab(q.id)}>
            <div className="quick-icon">{q.icon}</div>
            <div className="quick-label">{q.label}</div>
            <div className="quick-sub">{q.sub}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">📈 Weekly Revenue</div>
          <div className="rev-bars">
            {REV_DATA.map((v, i) => (
              <div key={i} className="rev-bar" style={{ height: `${(v / maxRev) * 100}%` }} title={`$${v}`} />
            ))}
          </div>
          <div className="rev-labels">
            {REV_DAYS.map((d) => <div key={d} className="rev-label">{d}</div>)}
          </div>
        </div>

        <div className="card">
          <div className="card-title">⚡ Recent Leads</div>
          {MOCK_LEADS.slice(0, 4).map((l) => {
            const svc = SERVICES.find((s) => s.id === l.service);
            return (
              <div key={l.id} className="lead-row">
                <div className="lead-service-dot" style={{ background: svc.color }} />
                <div className="lead-name">{l.name}</div>
                <div className="lead-city">{l.city}</div>
                <div className="lead-price" style={{ color: svc.color }}>${LEAD_PRICE[l.service]}</div>
                <span className={`badge badge-${l.status === "new" ? "urgent" : l.status}`}>{l.status}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-title">🔄 System Automation Status</div>
        {[
          { label: "Lead Capture Form", status: "Active", color: "#22c55e" },
          { label: "Vendor Email Notifications", status: "Active · Sent 4 today", color: "#22c55e" },
          { label: "AI Lead Routing", status: "Active", color: "#22c55e" },
          { label: "Google Ads Integration", status: "Setup Required", color: "#f97316" },
          { label: "Stripe Payments", status: "Setup Required", color: "#f97316" },
        ].map((item) => (
          <div key={item.label} className="lead-row">
            <div className="lead-service-dot" style={{ background: item.color }} />
            <div style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{item.label}</div>
            <div style={{ fontSize: 12, color: item.color, fontWeight: 600 }}>{item.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Leads({ showToast }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? MOCK_LEADS : MOCK_LEADS.filter((l) => l.service === filter || l.status === filter);

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">⚡ Live Leads</div>
        <div className="page-sub">Real-time lead feed. Auto-notifies vendors on new entries.</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "water", "fire", "mold", "new", "available", "sold"].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline"}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div className="card">
        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr 80px 70px 90px 100px", gap: 12, padding: "8px 0 12px", borderBottom: "1px solid var(--border)", fontSize: 11, color: "var(--muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px" }}>
          <div />
          <div>Contact</div><div>Location</div><div>Service</div><div>Price</div><div>Status</div><div>Action</div>
        </div>
        {filtered.map((l) => {
          const svc = SERVICES.find((s) => s.id === l.service);
          return (
            <div key={l.id} style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr 80px 70px 90px 100px", gap: 12, alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
              <div className="lead-service-dot" style={{ background: svc.color }} />
              <div><div style={{ fontWeight: 600 }}>{l.name}</div><div style={{ fontSize: 11, color: "var(--muted)" }}>{l.time}</div></div>
              <div style={{ color: "var(--muted)" }}>{l.city}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: svc.color }}>{svc.label}</div>
              <div style={{ fontWeight: 700, fontFamily: "Syne", color: svc.color }}>${LEAD_PRICE[l.service]}</div>
              <span className={`badge badge-${l.status === "new" ? "urgent" : l.status}`}>{l.status}</span>
              {l.status !== "sold" ? (
                <button className="btn btn-sm btn-green" onClick={() => showToast(`Lead sold to vendor for $${LEAD_PRICE[l.service]}!`)}>
                  Sell Lead
                </button>
              ) : (
                <span style={{ fontSize: 12, color: "var(--muted)" }}>Sold ✓</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubmitLead({ showToast }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", city: "", state: "", service: "water", urgency: "today", desc: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    if (!form.name || !form.phone || !form.service) { alert("Please fill required fields."); return; }
    showToast("Lead submitted! Vendors notified automatically.");
    setForm({ name: "", phone: "", email: "", address: "", city: "", state: "", service: "water", urgency: "today", desc: "" });
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">📋 Submit New Lead</div>
        <div className="page-sub">Manual lead entry. System auto-routes to matching vendors.</div>
      </div>

      <div className="service-grid" style={{ marginBottom: 24 }}>
        {SERVICES.map((s) => (
          <div key={s.id} className={`service-card${form.service === s.id ? " selected" : ""}`}
            style={{ "--sc": s.color, "--sc-bg": s.color + "11" }}
            onClick={() => setForm((f) => ({ ...f, service: s.id }))}>
            <div className="service-icon">{s.icon}</div>
            <div className="service-name">{s.label}</div>
            <div className="service-desc">{s.desc}</div>
            <div className="service-price" style={{ color: s.color }}>${LEAD_PRICE[s.id]}</div>
            <div className="service-urgency" style={{ color: s.color }}>{s.urgency}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">📝 Lead Details</div>
        <div className="form-grid">
          <div><label>Full Name *</label><input placeholder="John Smith" value={form.name} onChange={set("name")} /></div>
          <div><label>Phone *</label><input placeholder="(555) 000-0000" value={form.phone} onChange={set("phone")} /></div>
          <div><label>Email</label><input placeholder="john@email.com" value={form.email} onChange={set("email")} /></div>
          <div><label>Urgency</label>
            <select value={form.urgency} onChange={set("urgency")}>
              <option value="emergency">🚨 Emergency – Right Now</option>
              <option value="today">Today</option>
              <option value="this_week">This Week</option>
              <option value="quote_only">Quote Only</option>
            </select>
          </div>
          <div><label>Street Address</label><input placeholder="123 Main St" value={form.address} onChange={set("address")} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px", gap: 8 }}>
            <div><label>City</label><input placeholder="Phoenix" value={form.city} onChange={set("city")} /></div>
            <div><label>State</label><input placeholder="AZ" value={form.state} onChange={set("state")} /></div>
          </div>
          <div className="form-full"><label>Description of Damage</label>
            <textarea placeholder="Describe the damage, estimated square footage, what happened..." value={form.desc} onChange={set("desc")} />
          </div>
        </div>
        <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={submit}>⚡ Submit & Auto-Notify Vendors</button>
          <button className="btn btn-outline" onClick={() => setForm({ name: "", phone: "", email: "", address: "", city: "", state: "", service: "water", urgency: "today", desc: "" })}>Clear</button>
        </div>
      </div>
    </div>
  );
}

function Vendors({ showToast }) {
  const vendors = [
    { name: "AquaRescue Restoration", area: "Phoenix, AZ · Scottsdale", services: ["water", "mold"], leads: 12, spent: 1380, rating: 4.8 },
    { name: "FireMaster Pro", area: "Dallas, TX · Fort Worth", services: ["fire", "water"], leads: 8, spent: 1100, rating: 4.9 },
    { name: "MoldPro Solutions", area: "Miami, FL · Broward", services: ["mold"], leads: 5, spent: 425, rating: 4.7 },
    { name: "All Restore LLC", area: "Atlanta, GA · Marietta", services: ["water", "fire", "mold"], leads: 15, spent: 1875, rating: 4.6 },
  ];
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">🤝 Vendor Management</div>
        <div className="page-sub">Manage your vendor network. System auto-matches leads to vendors by service & area.</div>
      </div>
      <div style={{ marginBottom: 20 }}>
        <button className="btn btn-primary" onClick={() => showToast("Vendor invite sent!")}>+ Invite New Vendor</button>
      </div>
      <div className="vendor-grid">
        {vendors.map((v) => (
          <div key={v.name} className="vendor-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="vendor-name">{v.name}</div>
                <div className="vendor-meta">📍 {v.area}</div>
              </div>
              <div style={{ fontSize: 13, color: "#f59e0b", fontWeight: 700 }}>★ {v.rating}</div>
            </div>
            <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
              {v.services.map((s) => {
                const svc = SERVICES.find((x) => x.id === s);
                return <span key={s} className="badge" style={{ background: svc.color + "22", color: svc.color }}>{svc.label}</span>;
              })}
            </div>
            <div className="vendor-stats">
              <div><div className="vendor-stat-val">{v.leads}</div><div className="vendor-stat-lab">Leads Bought</div></div>
              <div><div className="vendor-stat-val">${v.spent}</div><div className="vendor-stat-lab">Total Spent</div></div>
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button className="btn btn-sm btn-outline" onClick={() => showToast(`Email sent to ${v.name}`)}>Email</button>
              <button className="btn btn-sm btn-outline">View Leads</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Emails() {
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">📨 Auto Email Log</div>
        <div className="page-sub">Every email sent automatically by the system. Zero manual work.</div>
      </div>
      <div className="two-col" style={{ marginBottom: 20 }}>
        {[
          { label: "Emails Sent Today", value: "18", color: "#0ea5e9" },
          { label: "Open Rate", value: "74%", color: "#22c55e" },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ "--c": s.color }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-title">📬 Recent Automated Emails</div>
        {VENDOR_EMAILS.map((e) => (
          <div key={e.id} className="email-row">
            <span style={{ fontSize: 16 }}>✉️</span>
            <div className="email-to">{e.to}</div>
            <div className="email-subject">{e.subject}</div>
            <div className={`email-status-${e.status}`}>{e.status.toUpperCase()}</div>
            <div className="email-time">{e.time}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-title">⚙️ Email Templates (Auto-Sent)</div>
        {[
          { name: "New Lead Alert → Vendor", trigger: "When a lead is submitted", desc: "Sends lead details + purchase link to matching vendors" },
          { name: "Lead Confirmation → Client", trigger: "When a lead is submitted", desc: "Confirms we received their request, sets expectations" },
          { name: "Vendor Welcome", trigger: "When a new vendor joins", desc: "Onboarding email with portal access and pricing" },
          { name: "Follow-Up → Unsold Lead", trigger: "24 hrs after submission if unsold", desc: "Re-pings all vendors in the area" },
        ].map((t) => (
          <div key={t.name} className="lead-row">
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{t.desc}</div>
            </div>
            <div style={{ fontSize: 11, color: "#a78bfa", fontWeight: 600, flexShrink: 0 }}>{t.trigger}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your 1212 Marketing AI. I can draft vendor outreach emails, write Google Ads copy, help you price leads, suggest automation improvements, and more. What do you need?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const QUICK_PROMPTS = [
    "Write a vendor outreach email for a new water damage lead in Phoenix",
    "Give me Google Ads copy for fire damage restoration",
    "How should I price mold remediation leads?",
    "Draft a follow-up email to a vendor who hasn't responded",
  ];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    const newMsgs = [...messages, { role: "user", content: msg }];
    setMessages(newMsgs);
    setLoading(true);
    try {
      const reply = await askClaude(newMsgs.map((m) => ({ role: m.role, content: m.content })));
      setMessages([...newMsgs, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMsgs, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">🤖 AI Business Assistant</div>
        <div className="page-sub">Your 24/7 automation brain. Ask anything about your lead gen business.</div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {QUICK_PROMPTS.map((p) => (
          <button key={p} className="btn btn-sm btn-outline" onClick={() => send(p)} style={{ fontSize: 12 }}>{p}</button>
        ))}
      </div>
      <div className="chat-container">
        <div className="chat-header">
          <div className="pulse" />
          <span style={{ fontFamily: "Syne", fontWeight: 700 }}>1212 AI</span>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>Powered by Claude</span>
        </div>
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`msg msg-${m.role === "user" ? "user" : "ai"}`}>
              <div className="msg-label">{m.role === "user" ? "You" : "1212 AI"}</div>
              <div className="msg-bubble">{m.content}</div>
            </div>
          ))}
          {loading && (
            <div className="msg msg-ai">
              <div className="msg-label">1212 AI</div>
              <div className="msg-bubble"><div className="typing"><span /><span /><span /></div></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="chat-input-row">
          <textarea className="chat-input" placeholder="Ask me to write an email, draft ad copy, price a lead..."
            value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            rows={1} />
          <button className="btn btn-primary" onClick={() => send()} disabled={loading || !input.trim()}>Send</button>
        </div>
      </div>
    </div>
  );
}

function Setup() {
  const steps = [
    { num: "01", title: "Host your website", done: false, desc: "Deploy this app to Vercel (free). Go to vercel.com, connect GitHub, and deploy. Your site will be live in 2 minutes.", link: "https://vercel.com" },
    { num: "02", title: "Connect Stripe for payments", done: false, desc: "Create a free Stripe account. Add your Stripe publishable key to accept vendor payments when they buy leads.", link: "https://stripe.com" },
    { num: "03", title: "Set up SendGrid for emails", done: false, desc: "Create a free SendGrid account (100 emails/day free). Add your API key to enable automatic vendor notifications.", link: "https://sendgrid.com" },
    { num: "04", title: "Launch Google Ads", done: false, desc: "Start with $30–50/day budget. Target 'water damage restoration [city]', 'fire damage repair', 'mold removal'. Use call-only ads for fastest leads.", link: "https://ads.google.com" },
    { num: "05", title: "Recruit 5 vendors per service", done: false, desc: "Use the AI Assistant to draft vendor outreach emails. Target local restoration companies on Google Maps. Aim for 3–5 per city.", link: null },
    { num: "06", title: "Set your lead pricing", done: false, desc: "Recommended: Water $100–150, Fire $125–175, Mold $75–100. Adjust based on your ad costs and local market.", link: null },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">⚙️ Setup Guide</div>
        <div className="page-sub">Complete these steps to hit $660+/day on autopilot.</div>
      </div>
      <div className="card" style={{ marginBottom: 20, background: "linear-gradient(135deg,#7c3aed22,#a78bfa11)", borderColor: "#7c3aed44" }}>
        <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>💡 The $660/Day Formula</div>
        <div style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.7 }}>
          <b style={{ color: "var(--text)" }}>5–6 leads/day</b> × avg <b style={{ color: "var(--text)" }}>$118/lead</b> = <b style={{ color: "#22c55e" }}>$660+ daily revenue</b><br />
          Google Ads: ~$40/day spend → ~60 visitors → ~10% form fill → 6 leads<br />
          Net profit after ad spend: <b style={{ color: "#22c55e" }}>~$620/day</b>
        </div>
      </div>
      {steps.map((s) => (
        <div key={s.num} className="card" style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
          <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 28, color: "#7c3aed44", flexShrink: 0, lineHeight: 1 }}>{s.num}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{s.title}</div>
            <div style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6 }}>{s.desc}</div>
            {s.link && <a href={s.link} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 10, color: "#a78bfa", fontSize: 13, fontWeight: 600 }}>Open {s.link} →</a>}
          </div>
        </div>
      ))}
    </div>
  );
}
