import { useMemo, useState } from "react";
import { Bot, BookOpen, FolderKanban, Globe, Terminal, Settings, Search, Star, Plus, Columns2, LayoutGrid, Send, X, Maximize2, Grip, PanelTop, Sparkles, RefreshCw, ExternalLink } from "lucide-react";
import { useStore } from "./store";
import { fetchModels, streamChat, testConnection } from "./api";
import type { WorkspacePanel } from "./types";

function PanelView({ panel }: { panel: WorkspacePanel }) {
  const { models, apiKey, updatePanel, closePanel, addMessage } = useStore();
  const [draft, setDraft] = useState(""); const [busy, setBusy] = useState(false); const [localError, setLocalError] = useState("");
  const modelId = panel.modelId || models[0]?.id || "";
  async function send() {
    if (!draft.trim() || busy) return;
    const text = draft.trim(); setDraft(""); setLocalError("");
    addMessage(panel.id, { role: "user", content: text });
    if (!apiKey) { setLocalError("Add your OpenRouter API key in Settings to enable live responses."); return; }
    if (!modelId) { setLocalError("Choose a model from the model dock."); return; }
    setBusy(true); let answer = "";
    addMessage(panel.id, { role: "assistant", content: "" });
    try {
      const history = [...panel.messages, { role: "user" as const, content: text }];
      await streamChat(apiKey, modelId, history, token => { answer += token; updatePanel(panel.id, { messages: [...history, { role: "assistant", content: answer }] }); });
    } catch (e) { setLocalError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  return <section className="panel" draggable onDragStart={e => e.dataTransfer.setData("text/panel-id", panel.id)}>
    <header className="panel-head"><div className="panel-title"><Grip size={14}/>{panel.kind === "chat" ? <Bot/> : panel.kind === "notes" ? <BookOpen/> : panel.kind === "browser" ? <Globe/> : <Terminal/>}<strong>{panel.title}</strong><span className="project-chip">{panel.projectId}</span></div><div className="panel-actions">
      {panel.kind === "chat" && <select value={modelId} onChange={e => updatePanel(panel.id, { modelId: e.target.value })}>{models.map(m => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}</select>}
      <button className="tiny-icon" title="Toggle floating/docked" onClick={() => updatePanel(panel.id, { mode: panel.mode === "docked" ? "floating" : "docked" })}><Maximize2 size={14}/></button>
      <button className="tiny-icon" title="Close panel" onClick={() => closePanel(panel.id)}><X size={15}/></button>
    </div></header>
    {panel.kind === "chat" && <div className="chat-panel"><div className="messages">{panel.messages.length === 0 ? <div className="welcome"><div className="hero-icon"><Sparkles/></div><h2>What are we building today?</h2><p>This panel has its own model and conversation.</p></div> : panel.messages.map((m,i) => <div className={`message ${m.role}`} key={i}><b>{m.role === "user" ? "You" : "Assistant"}</b><div>{m.content || (busy ? "Thinking…" : "")}</div></div>)}{localError && <p className="error">{localError}</p>}</div><div className="composer"><textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void send();} }} placeholder="Message this AI panel…"/><button className="send" disabled={busy} onClick={() => void send()}><Send size={16}/></button></div></div>}
    {panel.kind === "notes" && <div className="panel-body"><div className="subtle-label">PROJECT NOTE · AUTOSAVED LOCALLY</div><textarea className="notes-editor" value={panel.noteText || ""} onChange={e => updatePanel(panel.id, { noteText: e.target.value })} placeholder="Capture decisions, ideas, TODOs, and research…"/><p className="hint">Notes are currently stored in this browser profile.</p></div>}
    {panel.kind === "browser" && <div className="panel-body"><div className="address"><Globe size={15}/><input value={panel.url || ""} onChange={e => updatePanel(panel.id,{url:e.target.value})} onKeyDown={e => {if(e.key==="Enter"){let u=panel.url||"";if(!/^https?:\/\//.test(u))u="https://"+u;updatePanel(panel.id,{url:u});}}}/><button onClick={() => {let u=panel.url||"";if(!/^https?:\/\//.test(u))u="https://"+u;updatePanel(panel.id,{url:u});}}>Go</button><button title="Open in new tab" onClick={() => window.open(panel.url,"_blank","noopener,noreferrer")}><ExternalLink size={14}/></button></div><div className="browser-placeholder"><Globe size={30}/><strong>Browser workspace</strong><span>For safety and compatibility, websites open in a separate browser tab in this starter.</span></div></div>}
    {panel.kind === "terminal" && <div className="terminal-body"><div className="terminal-line"><span>workspace</span> $ <span className="muted">Terminal execution is disabled until an isolated sandbox is configured.</span></div><p className="hint">No commands are executed on your device by this prototype.</p></div>}
  </section>;
}

export default function App() {
  const { panels, projects, activeProjectId, models, favorites, apiKey, setApiKey, setModels, setLoadingModels, loadingModels, error, setError, toggleFavorite, setActiveProject, addProject, addPanel } = useStore();
  const [query,setQuery]=useState(""); const [picker,setPicker]=useState(false); const [settings,setSettings]=useState(false); const [keyDraft,setKeyDraft]=useState(apiKey); const [status,setStatus]=useState(""); const [projectDraft,setProjectDraft]=useState("");
  const [orientation,setOrientation]=useState<"grid"|"columns">("grid");
  const filtered=useMemo(()=>models.filter(m=>(m.name||m.id).toLowerCase().includes(query.toLowerCase())||m.id.toLowerCase().includes(query.toLowerCase())),[models,query]);
  async function loadModels() { if(!apiKey){setError("Enter an OpenRouter API key in Settings first.");return;} setLoadingModels(true);setError("");try{setModels(await fetchModels(apiKey));}catch(e){setError(e instanceof Error?e.message:"Could not load models");}finally{setLoadingModels(false);} }
  async function saveKey() { setApiKey(keyDraft.trim()); setStatus("Key is held in memory for this session. Test the connection or load models."); }
  async function checkKey() { try { setApiKey(keyDraft.trim()); const result=await testConnection(keyDraft.trim());setStatus(result.message||"Connection successful."); } catch(e){setStatus(e instanceof Error?e.message:"Connection failed");} }
  const activeProject=projects.find(p=>p.id===activeProjectId);
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark">O</div><div><strong>OpenRouter Workspace</strong><small>Multi-model studio</small></div></div>
      <nav className="tools"><button onClick={()=>addPanel("notes")}><BookOpen/> Notes</button><button onClick={()=>{const n=prompt("New project name");if(n?.trim())addProject(n.trim());}}><FolderKanban/> Projects</button><button onClick={()=>addPanel("browser")}><Globe/> Browser</button><button onClick={()=>addPanel("terminal")}><Terminal/> Terminal</button></nav>
      <select className="project-select" value={activeProjectId} onChange={e=>setActiveProject(e.target.value)}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <button className="icon-button" title="Settings" onClick={()=>{setKeyDraft(apiKey);setSettings(true);}}><Settings/></button>
    </header>
    <main className={`workspace ${orientation}`}>{panels.filter(p=>p.projectId===activeProjectId).map(p=><PanelView key={p.id} panel={p}/>)}{panels.filter(p=>p.projectId===activeProjectId).length===0&&<div className="empty-workspace"><LayoutGrid/><h2>Your workspace is empty</h2><button className="primary" onClick={()=>addPanel("chat")}><Plus/> Add AI panel</button></div>}</main>
    <footer className="model-dock"><div className="dock-label"><PanelTop/><span>MODEL DOCK</span></div><button className="model-select" onClick={()=>setPicker(v=>!v)}><Bot/><span>{models.length? "Choose model": "Load OpenRouter models"}</span><span>▴</span></button>
      <button className="dock-search" onClick={()=>setPicker(true)}><Search/> Search models</button>
      <div className="favorite-strip"><span className="favorite-label"><Star/> Favorites</span>{favorites.map(id=>{const m=models.find(x=>x.id===id);return m?<button className="favorite" key={id} onClick={()=>{}}>{m.name||m.id}</button>:null;})}</div>
      <div className="dock-actions"><button className="tiny-icon" title="Grid" onClick={()=>setOrientation("grid")}><LayoutGrid/></button><button className="tiny-icon" title="Columns" onClick={()=>setOrientation("columns")}><Columns2/></button><button className="primary small" onClick={()=>addPanel("chat")}><Plus/> AI panel</button></div>
      {picker&&<div className="model-popover"><div className="picker-heading"><strong>OpenRouter model catalog</strong><button className="tiny-icon" onClick={()=>setPicker(false)}><X/></button></div><div className="search-box"><Search/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search models…"/></div><button className="refresh" onClick={()=>void loadModels()} disabled={loadingModels}><RefreshCw/> {loadingModels?"Loading…":"Refresh live catalog"}</button>{error&&<p className="error">{error}</p>}<div className="model-list">{filtered.map(m=><div className="model-row" key={m.id}><button className="model-choice" onClick={()=>{document.querySelectorAll<HTMLSelectElement>(".panel select").forEach(s=>{s.value=m.id;s.dispatchEvent(new Event("change",{bubbles:true}));});setPicker(false);}}>{m.name||m.id}<small>{m.id} · context {m.context_length?.toLocaleString()||"unknown"}</small></button><button className={`star-button ${favorites.includes(m.id)?"on":""}`} onClick={()=>toggleFavorite(m.id)}><Star fill={favorites.includes(m.id)?"currentColor":"none"}/></button></div>)}</div></div>}
    </footer>
    {settings&&<div className="modal-backdrop" onClick={()=>setSettings(false)}><div className="settings-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><h2>Settings</h2><button className="tiny-icon" onClick={()=>setSettings(false)}><X/></button></div><label>OpenRouter API key</label><input type="password" value={keyDraft} onChange={e=>setKeyDraft(e.target.value)} placeholder="sk-or-…"/><p className="hint">This starter keeps the key in memory only and clears it on refresh. For production, configure a protected backend secret or OS credential vault. Never commit API keys.</p><div className="settings-actions"><button className="primary" onClick={()=>void saveKey()}>Use key for this session</button><button className="secondary" onClick={()=>void checkKey()}>Test connection</button><button className="secondary" onClick={()=>{setApiKey(keyDraft.trim());void loadModels();}}>Load models</button></div>{status&&<p className="hint">{status}</p>}</div></div>}
  </div>;
}