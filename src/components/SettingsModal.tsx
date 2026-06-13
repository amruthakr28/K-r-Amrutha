import React from "react";
import { 
  X, 
  HelpCircle, 
  Settings, 
  Layers, 
  ShieldCheck, 
  Cpu, 
  FolderSync, 
  Info,
  ChevronRight,
  Workflow
} from "lucide-react";
import { Workflow as WorkflowType, Theme } from "../types";

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  workflows: WorkflowType[];
  onToggleWorkflow: (id: string, enabled: boolean) => void;
  theme: Theme;
}

export default function SettingsModal({ isOpen, onClose, workflows, onToggleWorkflow, theme }: SettingsProps) {
  if (!isOpen) return null;

  const isLight = theme === "research-light";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div 
        className={`w-full max-w-2xl border rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] transition-all duration-300 ${
          isLight 
            ? "bg-white border-slate-200 text-slate-800 shadow-neutral-300" 
            : "bg-[#0b2414] border-emerald-900/60 text-emerald-50 shadow-black/80"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header banner */}
        <div className={`px-6 py-4 flex items-center justify-between transition-colors duration-300 ${
          isLight ? "bg-slate-900 text-white" : "bg-gradient-to-r from-emerald-950 to-[#0e361b] text-emerald-50 border-b border-emerald-900/40"
        }`}>
          <div className="flex items-center gap-2">
            <Settings className={`w-5 h-5 animate-spin-slow ${isLight ? "text-indigo-400" : "text-amber-300"}`} />
            <div>
              <h3 className="font-display font-black text-sm">System Help Guide & Settings</h3>
              <p className={`text-[10px] font-medium font-mono ${isLight ? "text-indigo-200" : "text-emerald-400"}`}>
                OpenWorld AI Core Console Configurations
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className={`p-1.5 rounded-md transition cursor-pointer ${
              isLight ? "hover:bg-white/10 text-slate-300 hover:text-white" : "hover:bg-emerald-900/50 text-emerald-400 hover:text-amber-205"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body Scrollable */}
        <div className={`flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin ${
          isLight ? "scrollbar-thumb-emerald-300" : "scrollbar-thumb-emerald-800"
        }`}>
          
          {/* Section 1: Overview Explanation */}
          <div className="space-y-3">
            <div className={`flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wide ${
              isLight ? "text-slate-800" : "text-amber-100"
            }`}>
              <Info className={`w-4 h-4 ${isLight ? "text-indigo-600" : "text-emerald-400"}`} />
              <span>Core Operational Design (RAG & Indexing)</span>
            </div>
            
            <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-emerald-200/80"}`}>
              OpenWorld AI represents a high-scale dynamic <strong>Retrieval-Augmented Generation (RAG)</strong> knowledge workspace. Traditional LLMs are prone to hallucinations because they rely on frozen training datasets. By injecting dynamic indexing schemas, compliance officers can inject, upload, modify, or delete document subsets on-the-fly without requiring expensive fine-tuning.
            </p>

            <div className={`border rounded-xl p-4 text-xs flex gap-3 transition-colors duration-300 ${
              isLight 
                ? "bg-indigo-50 border-indigo-100 text-indigo-900" 
                : "bg-emerald-950/40 border-emerald-900/50 text-emerald-250"
            }`}>
              <FolderSync className={`w-5 h-5 shrink-0 mt-0.5 ${isLight ? "text-indigo-600" : "text-amber-300"}`} />
              <div>
                <strong>Active Database Scaling:</strong> The system maintains over <strong>6,000 pages</strong> of structural guidelines in its database space. Text files uploaded instantly get processed into multi-dimension semantic similarity indexes, updating answer grounding targets dynamically.
              </div>
            </div>
          </div>

          {/* Section 2: Active Automated Pipelines (Workflows) */}
          <div className="space-y-3">
            <div className={`flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wide ${
              isLight ? "text-slate-800" : "text-amber-100"
            }`}>
              <Workflow className={`w-4 h-4 ${isLight ? "text-indigo-600" : "text-emerald-400"}`} />
              <span>Workflow Automation Protocols</span>
            </div>
            <p className={`text-xs ${isLight ? "text-slate-600" : "text-emerald-300/80"}`}>
              Configure automation pipelines that execute background prompts upon new file ingestions:
            </p>

            <div className="space-y-2">
              {workflows.map((wf) => (
                <div 
                  key={wf.id} 
                  className={`border rounded-xl p-3 flex items-center justify-between text-xs transition-colors duration-300 ${
                    isLight 
                      ? "bg-slate-50 border-slate-200/80 text-slate-800" 
                      : "bg-[#06180c]/50 border-emerald-900/30 text-emerald-100"
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span className={isLight ? "text-slate-800" : "text-white"}>{wf.name}</span>
                      <span className={`text-[8px] font-mono font-bold uppercase px-1 py-0.5 rounded-sm ${
                        isLight ? "bg-indigo-55 text-indigo-700" : "bg-emerald-950 text-emerald-405 border border-emerald-900/30"
                      }`}>
                        {wf.trigger === "on_upload" ? "Upload trigger" : "Manual run"}
                      </span>
                    </div>
                    <p className={`text-[11px] mt-0.5 leading-snug ${isLight ? "text-slate-500" : "text-emerald-300"}`}>{wf.description}</p>
                  </div>
                  
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input 
                      type="checkbox" 
                      checked={wf.enabled}
                      onChange={(e) => onToggleWorkflow(wf.id, e.target.checked)}
                      className="sr-only peer" 
                    />
                    <div className={`w-9 h-5 rounded-full peer peer-focus:outline-none transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white ${
                      isLight 
                        ? "bg-slate-200 peer-checked:bg-indigo-600" 
                        : "bg-emerald-950 peer-checked:bg-[#10b981]"
                    }`}></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Guardrail Mechanisms details */}
          <div className="space-y-3">
            <div className={`flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wide ${
              isLight ? "text-slate-800" : "text-amber-100"
            }`}>
              <ShieldCheck className={`w-4 h-4 ${isLight ? "text-indigo-600" : "text-emerald-400"}`} />
              <span>Security Guardrail Specifications</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`border rounded-xl p-4 text-xs space-y-1.5 transition-colors duration-300 ${
                isLight ? "border-slate-200 bg-slate-50/50 text-slate-700" : "border-emerald-900/30 bg-[#06180c]/50 text-emerald-100"
              }`}>
                <span className={`font-bold block ${isLight ? "text-slate-800" : "text-amber-105"}`}>Input Protection Rule Sets</span>
                <p className={isLight ? "text-slate-500" : "text-emerald-300/80"}>Strips script injections, prohibited keyword structures, code bypass directives, and malicious terminal overrides before prompting LLM modules.</p>
              </div>

              <div className={`border rounded-xl p-4 text-xs space-y-1.5 transition-colors duration-300 ${
                isLight ? "border-slate-200 bg-slate-50/50 text-slate-700" : "border-emerald-900/30 bg-[#06180c]/50 text-emerald-100"
              }`}>
                <span className={`font-bold block ${isLight ? "text-slate-800" : "text-amber-105"}`}>Output Exposure Sweep</span>
                <p className={isLight ? "text-slate-500" : "text-emerald-300/80"}>Filters response words to prevent credential leaks, private database pointers, or cleartext keys, enforcing regulatory corporate parameters.</p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer actions */}
        <div className={`px-6 py-4 flex justify-end text-xs font-medium border-t transition-colors duration-300 ${
          isLight ? "bg-slate-50 border-slate-200 text-slate-700" : "bg-emerald-950/40 border-emerald-900/40 text-white"
        }`}>
          <button 
            onClick={onClose}
            className={`px-4 py-2 rounded-lg cursor-pointer transition active:scale-95 text-white shadow-md font-bold ${
              isLight ? "bg-slate-900 hover:bg-slate-800" : "bg-emerald-700 hover:bg-emerald-600"
            }`}
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
}
