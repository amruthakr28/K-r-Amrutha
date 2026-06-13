import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Layers, 
  Files, 
  FileSpreadsheet, 
  BarChart3, 
  Sparkles, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  AlertTriangle,
  FolderSync,
  X,
  Edit2,
  FileCheck
} from "lucide-react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import MetricCards from "./components/MetricCards";
import UploadPanel from "./components/UploadPanel";
import QuestionPanel from "./components/QuestionPanel";
import AnalyticsPanel from "./components/AnalyticsPanel";
import ImageGenPanel from "./components/ImageGenPanel";
import SettingsModal from "./components/SettingsModal";
import { DocumentItem, ActivityLog, TokenRecord, Stats, Workflow, QueryResponse, Theme } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("openworld-theme");
    return (saved as Theme) || "forest-deep";
  });

  useEffect(() => {
    localStorage.setItem("openworld-theme", theme);
  }, [theme]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalDocuments: 0,
    totalPages: 0,
    totalChunks: 0,
    totalTokens: 1105000,
    averageLatency: 240,
    savedDocumentsCount: 0,
    recentHistory: [],
    tokenHistory: []
  });
  
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [geminiOnline, setGeminiOnline] = useState(true);
  const [queriesHistory, setQueriesHistory] = useState<Array<{ id: string; query: string; time: string; answer: string; tokens: number }>>([]);
  
  // Modals / Drawer toggles
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isModifyOpen, setIsModifyOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  
  // CRUD Temp status states
  const [modTitle, setModTitle] = useState("");
  const [modContent, setModContent] = useState("");
  const [modCategory, setModCategory] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Load stats & documents
  const loadStatsAndDocs = async () => {
    try {
      // stats
      const statsRes = await fetch("/api/stats");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
        setRecentActivities(statsData.recentHistory);
      }

      // documents
      const docsRes = await fetch("/api/documents");
      if (docsRes.ok) {
        const docsData = await docsRes.json();
        setDocuments(docsData);
      }

      // workflows
      const wfRes = await fetch("/api/workflows");
      if (wfRes.ok) {
        const wfData = await wfRes.json();
        setWorkflows(wfData);
      }

    } catch (err) {
      console.error("API Fetch error, utilizing offline client simulations...", err);
      // fallback simulation to make app instantly resilient if backend is booting
      setGeminiOnline(false);
    }
  };

  useEffect(() => {
    loadStatsAndDocs();
    
    // Periodically update to simulate high fidelity analytics streams
    const interval = setInterval(() => {
      loadStatsAndDocs();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogActivity = (message: string) => {
    const newLog: ActivityLog = {
      id: "act-cli-" + Math.random().toString(36).substr(2, 9),
      type: "workflow_run",
      message,
      timestamp: new Date().toISOString()
    };
    setRecentActivities(prev => [newLog, ...prev]);
  };

  const handleUploadSuccess = (name: string, content: string, category: string, type: string) => {
    loadStatsAndDocs();
    setStatusMessage(`Successfully chunked and indexed '${name}' into memory layers.`);
    setTimeout(() => setStatusMessage(""), 4000);
  };

  const handleDeleteDoc = async (id: string) => {
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        loadStatsAndDocs();
        handleLogActivity(`De-indexed and deleted document ID: ${id}`);
      }
    } catch (err) {
      console.error("Delete call failed:", err);
    }
  };

  const handleOpenModifyDoc = (doc: DocumentItem) => {
    setEditingDoc(doc);
    setModTitle(doc.name);
    setModContent(doc.content);
    setModCategory(doc.category);
    setIsModifyOpen(true);
  };

  const handleSaveModifiedDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    try {
      const response = await fetch(`/api/documents/${editingDoc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: modTitle,
          category: modCategory,
          content: modContent
        })
      });

      if (response.ok) {
        setIsModifyOpen(false);
        setEditingDoc(null);
        loadStatsAndDocs();
        setStatusMessage("Modified indexing document parameters successfully restated.");
        setTimeout(() => setStatusMessage(""), 4000);
      }
    } catch (err) {
      console.error("Modify call failed:", err);
    }
  };

  const handleToggleWorkflow = async (id: string, enabled: boolean) => {
    try {
      const res = await fetch("/api/workflows/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, enabled })
      });
      if (res.ok) {
        loadStatsAndDocs();
        handleLogActivity(`Automated Workflow setting modified: ID ${id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExecuteQuery = async (payload: {
    question: string;
    systemPromptInput: string;
    reasoningMode: boolean;
    bypassFilter: boolean;
    selectedGuardrails: { input: boolean; output: boolean };
  }) => {
    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error("Local query proxy failed");
      }
      
      const queryData: QueryResponse = await response.json();
      
      // Cache query into localized report list
      if (queryData.success) {
        const reportUnit = {
          id: "rep-" + Math.random().toString(36).substr(2, 9),
          query: payload.question,
          time: new Date().toLocaleTimeString(),
          answer: queryData.answer,
          tokens: queryData.tokensUsed.total
        };
        setQueriesHistory(prev => [reportUnit, ...prev]);
        loadStatsAndDocs();
      }

      return queryData;
    } catch (err) {
      console.error("Query failed:", err);
      return null;
    }
  };

  const handleSelectItem = (doc: DocumentItem) => {
    setSearchFilter(doc.name);
  };

  // Filter documents in local state
  const filteredDocs = documents.filter(doc => 
    doc.name.toLowerCase().includes(searchFilter.toLowerCase()) || 
    doc.category.toLowerCase().includes(searchFilter.toLowerCase()) ||
    doc.content.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const isLight = theme === "research-light";

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-emerald-600 selection:text-white antialiased transition-colors duration-300 ${
      isLight 
        ? "bg-[#f8faf9] text-slate-900" 
        : "bg-gradient-to-br from-[#041007] via-[#082211] to-[#030a05] text-emerald-50"
    }`}>
      
      {/* Top Header navbar integrations */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        geminiOnline={geminiOnline} 
        totalTokens={stats.totalTokens}
        theme={theme}
        setTheme={setTheme}
      />

      <div className="flex flex-1 relative">
        
        {/* Dynamic Sidebar */}
        <Sidebar 
          documents={documents}
          recentActivities={recentActivities}
          onOpenAddDoc={() => setIsAddOpen(true)}
          onOpenModifyDoc={handleOpenModifyDoc}
          onDeleteDoc={handleDeleteDoc}
          onOpenHelp={() => setIsHelpOpen(true)}
          stats={{
            totalDocuments: stats.totalDocuments,
            savedDocumentsCount: stats.savedDocumentsCount
          }}
          onTriggerSync={() => {
            loadStatsAndDocs();
            handleLogActivity("Manually synchronized 6,000 page dynamic local indices.");
          }}
          onSelectItem={handleSelectItem}
          theme={theme}
        />

        {/* Master Workspace Content Frame */}
        <main className={`flex-1 p-6 md:p-8 space-y-6 max-h-[calc(100vh-65px)] overflow-y-auto transition-colors duration-300 ${
          isLight ? "bg-[#f3f7f4]" : "bg-[#040e06]/65"
        }`}>
          
          {/* Status logs flash alerts */}
          {statusMessage && (
            <div className={`flex items-center gap-2 border rounded-xl py-3.5 px-4 shadow-xl text-xs font-mono font-bold animate-pulse-soft transition-all duration-300 ${
              isLight 
                ? "bg-emerald-50 border-emerald-300 text-emerald-950 shadow-emerald-100" 
                : "bg-gradient-to-r from-emerald-950 via-[#0d2f19] to-emerald-950 border border-emerald-500/35 text-amber-100 shadow-emerald-950/65"
            }`}>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Section Router Toggles */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              
              {/* Title Section */}
              <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-2 pb-3 border-b transition-colors duration-300 ${
                isLight ? "border-emerald-100" : "border-emerald-900/40"
              }`}>
                <div>
                  <h1 className={`font-display font-black text-2xl md:text-3xl tracking-tight transition-colors duration-300 ${
                    isLight ? "text-slate-900" : "text-amber-100 text-glow-gold"
                  }`}>Welcome to OpenWorld AI Workspace</h1>
                  <p className={`text-xs mt-1 transition-colors ${
                    isLight ? "text-slate-600" : "text-emerald-300/80"
                  }`}>Grounding system layouts, processing compliance books, and querying generative insights.</p>
                </div>
                <div className={`flex items-center gap-1.5 shadow-inner px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                  isLight 
                    ? "bg-emerald-50 border border-emerald-250 text-emerald-850" 
                    : "bg-emerald-950/40 border border-emerald-800/50 text-emerald-200"
                }`}>
                  <FileCheck className="w-4 h-4 text-emerald-505" />
                  <span>Cluster: 4 Canopy Nodes On standby</span>
                </div>
              </div>

              {/* Counts metrics */}
              <MetricCards 
                stats={stats} 
                geminiOnline={geminiOnline} 
                queriesRun={queriesHistory.length} 
                theme={theme}
              />

              {/* Q&A Console - Full Width */}
              <div className="space-y-6">
                <QuestionPanel 
                  onExecuteQuery={handleExecuteQuery} 
                  searchFilter={searchFilter}
                  setSearchFilter={setSearchFilter}
                  onActivityLog={handleLogActivity}
                  onUploadSuccess={handleUploadSuccess}
                  theme={theme}
                  documents={documents}
                />
              </div>

            </div>
          )}

          {activeTab === "crud" && (
            <div className="space-y-6">
              <div className={`pb-3 border-b transition-colors duration-300 ${
                isLight ? "border-emerald-100" : "border-emerald-900/30"
              }`}>
                <h1 className={`font-display font-black text-2xl transition-colors duration-300 ${
                  isLight ? "text-slate-900" : "text-amber-100 text-glow-gold"
                }`}>CRUD Management Laboratory</h1>
                <p className={`text-xs mt-1 transition-colors duration-300 ${
                  isLight ? "text-slate-600" : "text-emerald-300"
                }`}>Edit parameters, de-index guidelines, inject new vectors directly into RAG cache memory slots.</p>
              </div>

              {/* Upload custom box */}
              <UploadPanel 
                onUploadSuccess={handleUploadSuccess} 
                onActivityLog={handleLogActivity} 
                theme={theme}
              />

              {/* Advanced database index table */}
              <div className={`border rounded-2xl overflow-hidden shadow-xl backdrop-blur-md transition-all duration-300 ${
                isLight 
                  ? "bg-white border-[#cbdccf] text-slate-800" 
                  : "bg-emerald-950/20 border-emerald-900/40"
              }`}>
                <div className={`px-5 py-3.5 border-b flex justify-between items-center text-xs transition-colors duration-305 ${
                  isLight ? "bg-slate-50 border-slate-200 text-slate-800 font-bold" : "bg-emerald-955/40 border-emerald-900/30 text-amber-200"
                }`}>
                  <span className="font-extrabold uppercase tracking-widest text-[10px]">Active Storage Vectors List ({documents.length} objects)</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className={`border-b font-bold uppercase tracking-wider text-[10px]/none transition-colors duration-300 ${
                        isLight ? "bg-slate-100/60 border-slate-200 text-slate-650" : "bg-emerald-955/30 border-emerald-900/30 text-emerald-400"
                      }`}>
                        <th className="p-4">Name Document</th>
                        <th className="p-4">Category domain</th>
                        <th className="p-4">Pages volume</th>
                        <th className="p-4">Indexed Chunks</th>
                        <th className="p-4 text-right">Settings</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y font-semibold transition-colors duration-350 ${
                      isLight ? "divide-slate-200 text-slate-800" : "divide-emerald-955/45 text-emerald-100"
                    }`}>
                      {documents.map((d) => (
                        <tr key={d.id} className={isLight ? "hover:bg-slate-50 transition" : "hover:bg-emerald-900/10 transition"}>
                          <td className="p-4 flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-md border text-[9px] font-bold font-mono uppercase transition-colors ${
                              isLight ? "bg-emerald-50 border-emerald-250 text-emerald-805" : "bg-emerald-900/60 border-emerald-700/50 text-amber-200"
                            }`}>{d.type}</span>
                            <span className={`font-bold truncate max-w-sm ${isLight ? "text-slate-850" : "text-emerald-50"}`}>{d.name}</span>
                          </td>
                          <td className={isLight ? "p-4 text-slate-600 font-medium" : "p-4 text-emerald-350"}>{d.category}</td>
                          <td className={`p-4 font-mono ${isLight ? "text-slate-700" : "text-emerald-400"}`}>{d.pages.toLocaleString()} pages</td>
                          <td className={`p-4 font-mono font-bold ${isLight ? "text-emerald-705" : "text-amber-305"}`}>{(d.chunksCount).toLocaleString()} Chunks</td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button 
                                onClick={() => handleOpenModifyDoc(d)}
                                className={`p-1 px-2.5 rounded-xl flex items-center gap-1 border inline text-xs cursor-pointer transition ${
                                  isLight 
                                    ? "bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700 font-bold" 
                                    : "bg-emerald-955/40 hover:bg-emerald-900/40 border-emerald-800/40 text-emerald-205"
                                }`}
                              >
                                <Edit2 className={`w-3 h-3 ${isLight ? "text-emerald-700" : "text-amber-300"}`} />
                                <span>Edit text</span>
                              </button>
                              <button 
                                onClick={() => handleDeleteDoc(d.id)}
                                className={`p-1 px-2.5 rounded-xl flex items-center gap-1 border text-xs cursor-pointer transition ${
                                  isLight 
                                    ? "bg-rose-50 hover:bg-rose-100/80 border-rose-200 text-rose-800 font-bold" 
                                    : "bg-emerald-955/40 hover:bg-rose-955/20 border-rose-900/50 text-rose-300"
                                }`}
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "documents" && (
            <div className="space-y-6">
              <div className={`pb-3 border-b flex justify-between items-center transition-colors duration-300 ${
                isLight ? "border-emerald-100" : "border-emerald-900/30"
              }`}>
                <div>
                  <h1 className={`font-display font-black text-2xl transition-colors ${
                    isLight ? "text-slate-900" : "text-amber-100 text-glow-gold"
                  }`}>Indexed Knowledge books Reference</h1>
                  <p className={`text-xs mt-1 transition-colors ${isLight ? "text-slate-655" : "text-emerald-300"}`}>
                    Browse active texts split across RAG segments.
                  </p>
                </div>
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border transition-colors ${
                  isLight ? "bg-slate-50 border-slate-300 text-slate-700" : "bg-[#0c2415]/50 border-emerald-800/40 text-amber-300"
                }`}>
                  {filteredDocs.length} items found
                </span>
              </div>

              {/* Live listing grid with text matching */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredDocs.map((doc) => (
                  <div key={doc.id} className={`border rounded-2xl p-5 shadow-lg transition-all duration-300 flex flex-col justify-between ${
                    isLight 
                      ? "bg-white border-[#cbdccf] text-slate-800 hover:border-emerald-500 shadow-neutral-100/50" 
                      : "bg-[#0c2415]/10 border-emerald-900/30 text-emerald-50 hover:border-emerald-700/50 hover:bg-[#0c2415]/20"
                  }`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`rounded-full border text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 transition-colors ${
                          isLight ? "bg-emerald-50 border-emerald-205 text-emerald-850" : "bg-emerald-900/60 border-emerald-700/50 text-amber-100"
                        }`}>{doc.category}</span>
                        <span className={`font-mono text-[10px] ${isLight ? "text-slate-500" : "text-emerald-400"}`}>{doc.fileSize}</span>
                      </div>
                      <h4 className={`font-display font-black text-base leading-snug transition-colors ${
                        isLight ? "text-emerald-950" : "text-emerald-50"
                      }`}>{doc.name}</h4>
                      <div className={`p-3 rounded-xl border text-xs italic font-sans max-h-24 overflow-y-auto font-mono whitespace-pre-wrap transition-colors ${
                        isLight ? "bg-slate-50 border-slate-200 text-slate-700" : "bg-[#040e06]/65 border-emerald-955/50 text-emerald-250"
                      }`}>
                        "{doc.content}"
                      </div>
                    </div>

                    <div className={`flex justify-between items-center mt-4 pt-4 border-t text-[10px] font-mono transition-all duration-300 ${
                      isLight ? "border-slate-200 text-slate-655" : "border-emerald-900/20 text-emerald-400"
                    }`}>
                      <div>
                        <strong>{doc.pages.toLocaleString()} Pages</strong> ({doc.chunksCount.toLocaleString()} Chunks)
                      </div>
                      <button 
                        onClick={() => handleOpenModifyDoc(doc)}
                        className={`font-black flex items-center gap-1 uppercase cursor-pointer transition-all hover:scale-[1.02] ${
                          isLight ? "text-emerald-800 hover:text-emerald-950" : "text-amber-255 hover:text-amber-100"
                        }`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Update data source</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className={`pb-3 border-b transition-colors duration-300 ${
                isLight ? "border-emerald-100" : "border-emerald-900/30"
              }`}>
                <h1 className={`font-display font-black text-2xl transition-colors ${
                  isLight ? "text-slate-900" : "text-amber-100 text-glow-gold"
                }`}>Generated Reports Catalogue</h1>
                <p className={`text-xs mt-1 transition-colors ${isLight ? "text-slate-655" : "text-emerald-300"}`}>
                  Export previously requested questions and synthesized compliance dossiers into PPT/Word copies.
                </p>
              </div>

              <div className={`border rounded-2xl overflow-hidden shadow-xl backdrop-blur-md transition-colors duration-300 ${
                isLight ? "bg-white border-[#cbdccf] text-slate-800" : "bg-emerald-950/20 border-emerald-900/40"
              }`}>
                <div className={`p-4 border-b flex justify-between items-center text-xs transition-colors duration-300 ${
                  isLight ? "bg-slate-50 border-slate-205 text-slate-800" : "bg-emerald-955/40 border-emerald-900/30 text-amber-200"
                }`}>
                  <span className="font-extrabold uppercase tracking-widest text-[10px]">Dossiers Cached ({queriesHistory.length} files)</span>
                </div>
                
                {queriesHistory.length === 0 ? (
                  <div className={`p-12 text-center space-y-3.5 transition-colors ${isLight ? "text-slate-400" : "text-emerald-450"}`}>
                    <FileSpreadsheet className={`w-10 h-10 mx-auto ${isLight ? "text-[#5da471]" : "text-emerald-700 animate-pulse-soft"}`} />
                    <p className={`text-sm font-bold ${isLight ? "text-slate-800" : "text-emerald-200"}`}>Ready to Log Generated Assets</p>
                    <p className={`text-xs max-w-[280px] mx-auto leading-relaxed ${isLight ? "text-slate-500" : "text-emerald-400"}`}>
                      Ask questions in the main dashboard page and responses can instantly be recovered and compiled here.
                    </p>
                  </div>
                ) : (
                  <div className={`divide-y transition-colors duration-300 ${
                    isLight ? "divide-slate-200" : "divide-emerald-950/50"
                  }`}>
                    {queriesHistory.map((q) => (
                      <div key={q.id} className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${
                        isLight ? "hover:bg-slate-50" : "hover:bg-emerald-900/10"
                      }`}>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <span className={`text-[10px] font-mono font-bold ${isLight ? "text-slate-400" : "text-emerald-450"}`}>{q.time}</span>
                          <h4 className={`font-bold text-xs truncate ${isLight ? "text-slate-800" : "text-amber-100"}`}>Q: "{q.query}"</h4>
                          <p className={`text-[11px] line-clamp-1 ${isLight ? "text-slate-600" : "text-emerald-250"}`}>{q.answer}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10.5px] font-mono font-bold px-2.5 py-1 rounded-md shrink-0 border transition-all ${
                            isLight 
                              ? "bg-slate-50 border-slate-300 text-slate-800" 
                              : "bg-[#0c2415]/55 border-emerald-800/40 text-[#b4d8bc]"
                          }`}>
                            {q.tokens.toLocaleString()} tokens
                          </span>
                          <button
                            onClick={() => {
                              const pseudoBlob = new Blob([q.answer], { type: "text/plain" });
                              const pseudoLink = document.createElement("a");
                              pseudoLink.href = URL.createObjectURL(pseudoBlob);
                              pseudoLink.download = `report-copy-${q.id}.md`;
                              pseudoLink.click();
                              handleLogActivity(`Downloaded dossier ID: ${q.id}`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition active:scale-95 shadow-md"
                          >
                            <FolderSync className="w-3.5 h-3.5" />
                            <span>Quick export</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <AnalyticsPanel stats={stats} theme={theme} />
          )}

          {activeTab === "images" && (
            <ImageGenPanel onActivityLog={handleLogActivity} theme={theme} />
          )}

          {/* Footer Component */}
          <footer className={`mt-12 py-6 border-t px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-mono transition-all duration-300 ${
            isLight 
              ? "border-[#cbdccf]/60 bg-white/40 text-slate-500 font-semibold" 
              : "border-emerald-900/30 bg-[#040f07]/30 text-emerald-455"
          }`}>
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <span>OpenWorld AI Workspace</span>
              <span className={`h-1.5 w-1.5 rounded-full ${isLight ? "bg-emerald-600 animate-pulse-soft" : "bg-emerald-400 animate-pulse"}`} />
            </div>
            
            <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center transition-colors ${
              isLight ? "text-slate-405 font-medium" : "text-emerald-500/65"
            }`}>
              <span>Nodes: 4 Canopy Nodes</span>
              <span>•</span>
              <span>Index: Dynamic CRUD</span>
              <span>•</span>
              <span>Engine: Gemini-3.5-flash</span>
              <span>•</span>
              <span>Guardrails: Real-time Output protection</span>
            </div>

            <div className="text-right">
              <span>© {new Date().getFullYear()} OpenWorld Core documentation collective.</span>
            </div>
          </footer>

        </main>
      </div>

      {/* Settings Help guide Modal */}
      <SettingsModal 
        isOpen={isHelpOpen} 
        onClose={() => setIsHelpOpen(false)}
        workflows={workflows}
        onToggleWorkflow={handleToggleWorkflow}
        theme={theme}
      />

      {/* Side edit drawer (CRUD modifying) */}
      {isModifyOpen && editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs p-4">
          <div className={`w-full max-w-md h-full shadow-2xl flex flex-col p-6 space-y-4 rounded-2xl border transition-all duration-300 ${
            isLight 
              ? "bg-white border-slate-30D text-slate-800 shadow-neutral-300" 
              : "bg-gradient-to-b from-[#0a1e12]/98 to-[#040e08]/99 border-emerald-800/45 text-emerald-100"
          }`}>
            <div className={`flex items-center justify-between pb-3 border-b transition-all duration-300 ${
              isLight ? "border-emerald-100" : "border-emerald-900/30"
            }`}>
              <h3 className={`font-display font-black text-base transition-colors ${
                isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
              }`}>CRUD Modify text parameters</h3>
              <button 
                onClick={() => setIsModifyOpen(false)} 
                className={`p-1 rounded-md transition ${isLight ? "hover:bg-slate-100 text-slate-500" : "hover:bg-emerald-900/50 text-emerald-405"}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModifiedDoc} className="flex-1 flex flex-col justify-between">
              <div className="space-y-4 overflow-y-auto">
                <div className="flex flex-col gap-1">
                  <label className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    isLight ? "text-emerald-900" : "text-emerald-400"
                  }`}>Document Title</label>
                  <input
                    type="text"
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    className={`border rounded-xl p-2.5 text-xs outline-none transition-all ${
                      isLight 
                        ? "bg-slate-55 border-slate-300 text-slate-900 focus:bg-white focus:border-emerald-600" 
                        : "bg-[#051109]/80 border-[#0e3a1f] text-emerald-50 focus:ring-1 focus:ring-emerald-505 focus:border-emerald-500"
                    }`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    isLight ? "text-emerald-900" : "text-emerald-400 font-mono"
                  }`}>Category Directory</label>
                  <input
                    type="text"
                    value={modCategory}
                    onChange={(e) => setModCategory(e.target.value)}
                    className={`border rounded-xl p-2.5 text-xs outline-none transition-all ${
                      isLight 
                        ? "bg-slate-55 border-slate-300 text-slate-900 focus:bg-white focus:border-emerald-600" 
                        : "bg-[#051109]/80 border-[#0e3a1f] text-emerald-50 focus:ring-1 focus:ring-emerald-505 focus:border-emerald-500"
                    }`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    isLight ? "text-emerald-900" : "text-emerald-400 font-mono"
                  }`}>Content Data Block</label>
                  <textarea
                    value={modContent}
                    onChange={(e) => setModContent(e.target.value)}
                    rows={12}
                    className={`border rounded-xl p-2.5 text-xs font-mono outline-none transition-all ${
                      isLight 
                        ? "bg-slate-55 border-slate-300 text-slate-900 focus:bg-white focus:border-emerald-600" 
                        : "bg-[#051109]/80 border-[#0e3a1f] text-emerald-50 focus:ring-1 focus:ring-emerald-505 focus:border-emerald-500"
                    }`}
                  />
                </div>
              </div>

              <div className={`pt-4 border-t grid grid-cols-2 gap-3 text-xs font-semibold transition-colors duration-300 ${
                isLight ? "border-slate-205" : "border-emerald-900/30"
              }`}>
                <button
                  type="button"
                  onClick={() => setIsModifyOpen(false)}
                  className={`text-center py-2.5 rounded-xl cursor-pointer border transition-all ${
                    isLight 
                      ? "bg-slate-55 hover:bg-slate-100 border-slate-300 text-slate-700" 
                      : "bg-emerald-950 border-[#0e3a1f] text-emerald-400 hover:bg-emerald-900/50"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center py-2.5 rounded-xl cursor-pointer shadow-md"
                >
                  Save & Re-Index Chunks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Side Quick Add modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className={`w-full max-w-xl border shadow-2xl rounded-2xl p-6 relative transition-all duration-305 ${
            isLight 
              ? "bg-white border-slate-250 text-slate-800 shadow-neutral-300" 
              : "bg-gradient-to-b from-[#0b1f13] to-[#040e08] border-emerald-800/45 text-emerald-100"
          }`}>
            <button 
              onClick={() => setIsAddOpen(false)} 
              className={`absolute right-4 top-4 p-1.5 rounded-xl transition ${
                isLight ? "hover:bg-slate-100 text-slate-400" : "hover:bg-emerald-900/40 text-emerald-400"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
            <UploadPanel 
              onUploadSuccess={(n, c, cat, type) => {
                handleUploadSuccess(n, c, cat, type);
                setIsAddOpen(false);
              }}
              onActivityLog={handleLogActivity}
              theme={theme}
            />
          </div>
        </div>
      )}

    </div>
  );
}
