import React, { useState } from "react";
import { 
  History, 
  Settings, 
  FolderSync, 
  Plus, 
  Edit3, 
  LifeBuoy, 
  FileText, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Trash2,
  ListFilter
} from "lucide-react";
import { DocumentItem, ActivityLog, Theme } from "../types";

interface SidebarProps {
  documents: DocumentItem[];
  recentActivities: ActivityLog[];
  onOpenAddDoc: () => void;
  onOpenModifyDoc: (doc: DocumentItem) => void;
  onDeleteDoc: (id: string) => void;
  onOpenHelp: () => void;
  stats: {
    totalDocuments: number;
    savedDocumentsCount: number;
  };
  onTriggerSync: () => void;
  onSelectItem: (doc: DocumentItem) => void;
  theme: Theme;
}

export default function Sidebar({
  documents,
  recentActivities,
  onOpenAddDoc,
  onOpenModifyDoc,
  onDeleteDoc,
  onOpenHelp,
  stats,
  onTriggerSync,
  onSelectItem,
  theme
}: SidebarProps) {
  const [isHistExpanded, setIsHistExpanded] = useState(true);
  const [isDocsExpanded, setIsDocsExpanded] = useState(true);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const isLight = theme === "research-light";

  const getLogColor = (type: string) => {
    if (isLight) {
      switch (type) {
        case "upload": return "border-l-2 border-emerald-600 bg-[#ecf4f0] text-emerald-950 border-t border-b border-r border-[#cbdccf] shadow-xs";
        case "search": return "border-l-2 border-amber-600 bg-[#fbf7f0] text-[#5c4015] border-t border-b border-r border-[#eddcc4] shadow-xs";
        case "update": return "border-l-2 border-teal-600 bg-[#ebf5f3] text-teal-950 border-t border-b border-r border-teal-200 shadow-xs";
        case "delete": return "border-l-2 border-rose-500 bg-rose-50 text-rose-950 border-t border-b border-r border-rose-250/30 shadow-xs";
        case "workflow_run": return "border-l-2 border-emerald-500 bg-[#edfcf2] text-[#0f3c1d] border-t border-b border-r border-[#bad3c1]/45 shadow-xs";
        default: return "border-l-2 border-emerald-700 bg-emerald-50 text-slate-800 border-[#cbdccf] shadow-xs";
      }
    } else {
      switch (type) {
        case "upload": return "border-l-2 border-emerald-400 bg-emerald-950/50 text-emerald-100 border-t border-b border-r border-emerald-900/30";
        case "search": return "border-l-2 border-amber-400 bg-amber-955/30 text-amber-150 border-t border-b border-r border-amber-900/20";
        case "update": return "border-l-2 border-teal-400 bg-teal-955/50 text-teal-100 border-t border-b border-r border-teal-900/30";
        case "delete": return "border-l-2 border-rose-400 bg-rose-955/40 text-rose-100 border-t border-b border-r border-rose-900/20";
        case "workflow_run": return "border-l-2 border-emerald-300 bg-emerald-900/20 text-emerald-200 border-t border-b border-r border-emerald-900/30";
        default: return "border-l-2 border-emerald-600 bg-emerald-950/20 text-emerald-200 border-emerald-900/20";
      }
    }
  };

  return (
    <aside className={`w-80 border-r transition-all duration-300 p-5 flex flex-col h-[calc(100vh-65px)] gap-5 overflow-y-auto ${
      isLight 
        ? "bg-gradient-to-b from-[#f3f7f4] via-[#f7faf8] to-[#edf2ee] border-[#cbdccf] text-slate-800 scrollbar-thin scrollbar-thumb-emerald-300" 
        : "bg-gradient-to-b from-[#08180f]/95 via-[#0c2415]/95 to-[#06140b]/98 border-emerald-950/40 text-emerald-50 scrollbar-thin scrollbar-thumb-emerald-800"
    }`}>
      {/* Dynamic Inventory Block */}
      <div className="flex flex-col gap-1">
        <div className={`flex items-center justify-between pb-2 border-b transition-colors duration-300 ${
          isLight ? "border-emerald-200" : "border-emerald-900/40"
        }`}>
          <div className={`flex items-center gap-1.5 font-display text-[10px] font-bold tracking-widest uppercase transition-colors ${
            isLight ? "text-emerald-900" : "text-emerald-400"
          }`}>
            <ListFilter className={`w-3.5 h-3.5 ${isLight ? "text-emerald-750" : "text-emerald-400"}`} />
            <span>Workspace States</span>
          </div>
          <button 
            onClick={onTriggerSync}
            title="Update Data Index" 
            className={`p-1 rounded-md transition-all ${
              isLight 
                ? "text-emerald-750 hover:bg-[#e4ede7] hover:text-[#0b2912]" 
                : "text-emerald-400 hover:bg-emerald-905/50 hover:text-amber-200"
            }`}
          >
            <FolderSync className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className={`border p-3 rounded-xl shadow-inner flex flex-col transition-all duration-300 ${
            isLight ? "bg-[#ffffff]/90 border-[#cbdccf]" : "bg-emerald-955/40 border-emerald-900/50"
          }`}>
            <span className={`text-[9px] font-black uppercase tracking-wider ${isLight ? "text-emerald-800" : "text-emerald-400"}`}>Total Docs</span>
            <div className={`text-2xl font-display font-black mt-0.5 transition-colors ${
              isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
            }`}>{stats.totalDocuments}</div>
          </div>
          <div className={`border p-3 rounded-xl shadow-inner flex flex-col transition-all duration-300 ${
            isLight ? "bg-[#ffffff]/90 border-[#cbdccf]" : "bg-emerald-955/40 border-emerald-900/50"
          }`}>
            <span className={`text-[9px] font-black uppercase tracking-wider ${isLight ? "text-emerald-800" : "text-emerald-400"}`}>Saved Copies</span>
            <div className={`text-2xl font-display font-black mt-0.5 transition-colors ${
              isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
            }`}>{stats.savedDocumentsCount}</div>
          </div>
        </div>
      </div>

      {/* CRUD Quick Management Tool */}
      <div className={`border rounded-2xl p-4 shadow-lg flex flex-col gap-3 transition-all duration-305 ${
        isLight 
          ? "bg-[#ffffff]/95 border-[#bad3c1] text-slate-800" 
          : "bg-gradient-to-br from-[#0c2e17] via-[#05150a] to-[#010502] border-emerald-800/45 text-white"
      }`}>
        <div className="flex flex-col gap-1">
          <h4 className={`text-xs font-display font-black tracking-wider uppercase transition-colors duration-300 ${
            isLight ? "text-emerald-950 hover:text-glow-none" : "text-amber-100 text-glow-gold"
          }`}>CRUD Tool Cabinet</h4>
          <p className={`text-[10px] leading-normal transition-colors ${
            isLight ? "text-slate-600 font-medium" : "text-emerald-200/80"
          }`}>Update dynamic RAG database index elements on-the-fly.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-medium">
          <button
            onClick={onOpenAddDoc}
            className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-xl cursor-pointer transition active:scale-95 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Doc</span>
          </button>
          
          <button
            onClick={() => {
              if (selectedDocId) {
                const doc = documents.find(d => d.id === selectedDocId);
                if (doc) onOpenModifyDoc(doc);
              } else {
                alert("Please select a document from the lists below to modify.");
              }
            }}
            className={`flex items-center justify-center gap-1.5 border py-2 px-3 rounded-xl cursor-pointer transition active:scale-95 ${
              selectedDocId 
                ? isLight 
                  ? "border-emerald-600 text-emerald-950 bg-[#ecf4f0]/80 hover:bg-[#dfede4]" 
                  : "border-emerald-500 text-amber-100 bg-emerald-950/40 hover:bg-emerald-900/40" 
                : isLight 
                  ? "border-slate-200 text-slate-300 cursor-not-allowed" 
                  : "border-emerald-900/40 text-emerald-700/30 cursor-not-allowed"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modify</span>
          </button>
        </div>

        <button
          onClick={onTriggerSync}
          className={`w-full flex items-center justify-center gap-2 border py-1.5 rounded-xl text-[10px] font-mono font-bold transition-all duration-300 ${
            isLight 
              ? "bg-slate-50 border-[#cbdccf] text-emerald-900 hover:bg-slate-100" 
              : "bg-emerald-950/60 hover:bg-emerald-900/30 border-emerald-800/50 text-amber-200"
          }`}
        >
          <FolderSync className={`w-3.5 h-3.5 ${isLight ? "text-emerald-750" : "text-emerald-450"}`} />
          <span>Synchronize Index (6,000p)</span>
        </button>
      </div>

      {/* Dynamic Interactive Document List */}
      <div className="flex flex-col gap-1">
        <button
          onClick={() => setIsDocsExpanded(!isDocsExpanded)}
          className={`flex items-center justify-between font-display text-[11px] font-extrabold tracking-widest uppercase pb-1 cursor-pointer transition-all duration-300 ${
            isLight ? "text-emerald-900" : "text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <FileText className={`w-3.5 h-3.5 ${isLight ? "text-emerald-700" : "text-amber-300"}`} />
            <span>Indexed Documents</span>
          </div>
          {isDocsExpanded ? <ChevronUp className="w-4 h-4 text-emerald-500" /> : <ChevronDown className="w-4 h-4 text-emerald-500" />}
        </button>

        {isDocsExpanded && (
          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto mt-1 pr-1">
            {documents.length === 0 ? (
              <div className={`text-xs py-3 text-center border border-dashed rounded-xl ${
                isLight ? "text-slate-400 border-[#cbdccf]" : "text-emerald-505/70 border-emerald-900/40"
              }`}>
                No active documents
              </div>
            ) : (
              documents.map((doc) => {
                const isSelected = selectedDocId === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      setSelectedDocId(doc.id);
                      onSelectItem(doc);
                    }}
                    className={`group flex items-center justify-between p-2 rounded-xl cursor-pointer text-xs border transition-all duration-305 ${
                      isSelected 
                        ? isLight 
                          ? "bg-[#ecf4f0] border-emerald-600 shadow-xs text-emerald-950" 
                          : "bg-gradient-to-r from-emerald-900/50 to-emerald-950/60 border-emerald-400 shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/10 text-glow-emerald" 
                        : isLight 
                          ? "bg-white border-[#e0eae2] text-slate-800 hover:bg-[#edf4ef]/50" 
                          : "bg-emerald-950/20 border-emerald-900/30 hover:bg-emerald-900/10 hover:border-emerald-800/50"
                    }`}
                  >
                    <div className="flex items-start gap-2 max-w-[80%]">
                      <div className={`mt-0.5 p-1 rounded-md text-[9px] font-black uppercase ${
                        doc.type === "pdf" 
                          ? isLight ? "bg-rose-105 text-rose-800 border border-rose-200" : "bg-rose-950/50 text-rose-300 border border-rose-900/30" 
                          : doc.type === "ppt" 
                          ? isLight ? "bg-amber-100 text-amber-900 border border-amber-200" : "bg-amber-955/50 text-amber-300 border border-amber-900/30" 
                          : isLight ? "bg-emerald-100 text-emerald-805 border border-emerald-200" : "bg-emerald-955/50 text-emerald-300 border border-emerald-900/30"
                      }`}>
                        {doc.type}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className={`font-bold truncate ${
                          isSelected 
                            ? isLight ? "text-emerald-950" : "text-amber-105" 
                            : isLight ? "text-slate-705" : "text-emerald-100"
                        }`}>{doc.name}</span>
                        <div className={`flex items-center gap-1.5 text-[9px] font-mono ${
                          isLight ? "text-emerald-800" : "text-[#2ebd59]"
                        }`}>
                          <span>{doc.pages.toLocaleString()} pages</span>
                          <span>•</span>
                          <span>{doc.chunksCount.toLocaleString()} chunks</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDoc(doc.id);
                        if (selectedDocId === doc.id) setSelectedDocId(null);
                      }}
                      className={`p-1 rounded-md opacity-0 group-hover:opacity-100 transition-all duration-200 ${
                        isLight ? "text-slate-400 hover:text-rose-600 hover:bg-rose-50" : "text-emerald-500 hover:text-rose-455 hover:bg-rose-955/40"
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Recent Activity Logs */}
      <div className="flex-1 flex flex-col gap-1 min-h-[190px]">
        <button
          onClick={() => setIsHistExpanded(!isHistExpanded)}
          className={`flex items-center justify-between font-display text-[11px] font-extrabold tracking-widest uppercase pb-1 cursor-pointer transition-all duration-300 ${
            isLight ? "text-emerald-900" : "text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <History className={`w-3.5 h-3.5 ${isLight ? "text-emerald-700" : "text-amber-305"}`} />
            <span>Activity History Stream</span>
          </div>
          {isHistExpanded ? <ChevronUp className="w-4 h-4 text-emerald-505" /> : <ChevronDown className="w-4 h-4 text-emerald-505" />}
        </button>

        {isHistExpanded && (
          <div className="flex-1 overflow-y-auto space-y-2.5 mt-1 pr-1 max-h-72">
            {recentActivities.length === 0 ? (
              <div className={`text-xs italic py-4 text-center ${isLight ? "text-slate-400" : "text-[#5da471]"}`}>
                Waiting for actions...
              </div>
            ) : (
              recentActivities.map((log) => (
                <div 
                  key={log.id} 
                  className={`p-2.5 rounded-xl text-[11px] leading-relaxed transition-all duration-200 ${getLogColor(log.type)}`}
                >
                  <p className="font-semibold">{log.message}</p>
                  <div className={`flex items-center gap-1 text-[9px] font-mono mt-1 ${
                    isLight ? "text-emerald-700" : "text-emerald-400/85"
                  }`}>
                    <Clock className="w-2.5 h-2.5" />
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Settings & Helps Block */}
      <div className={`pt-2.5 border-t flex items-center justify-between text-xs transition-colors duration-300 ${
        isLight ? "border-emerald-200 text-slate-700" : "border-emerald-900/40 text-[#5da471]"
      }`}>
        <button
          onClick={onOpenHelp}
          className={`flex items-center gap-1.5 transition cursor-pointer font-bold ${
            isLight ? "text-emerald-900 hover:text-emerald-950" : "text-emerald-300 hover:text-amber-100"
          }`}
        >
          <LifeBuoy className={`w-4 h-4 shrink-0 ${isLight ? "text-emerald-700" : "text-amber-300"}`} />
          <span>Need Help? Info</span>
        </button>

        <span className={`text-[9px] font-mono font-bold tracking-wider ${
          isLight ? "text-emerald-700" : "text-emerald-600"
        }`}>
          TROPIC CORE API v2.5
        </span>
      </div>
    </aside>
  );
}
