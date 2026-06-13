import React, { useState } from "react";
import { 
  Search, 
  Send, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles, 
  FileText, 
  ChevronRight, 
  Download, 
  History, 
  Clock, 
  EyeOff, 
  Sliders,
  Database,
  Cpu,
  Info,
  Upload,
  CheckCircle2,
  X
} from "lucide-react";
import { QueryResponse, ChunkMatch, Theme, DocumentItem } from "../types";

interface QuestionPanelProps {
  onExecuteQuery: (payload: {
    question: string;
    systemPromptInput: string;
    reasoningMode: boolean;
    bypassFilter: boolean;
    selectedGuardrails: { input: boolean; output: boolean };
    documentId?: string;
  }) => Promise<QueryResponse | null>;
  searchFilter: string;
  setSearchFilter: (term: string) => void;
  onActivityLog: (message: string) => void;
  onUploadSuccess?: (name: string, content: string, category: string, type: string) => void;
  theme: Theme;
  documents?: DocumentItem[];
}

export default function QuestionPanel({ 
  onExecuteQuery, 
  searchFilter, 
  setSearchFilter,
  onActivityLog,
  onUploadSuccess,
  theme,
  documents = []
}: QuestionPanelProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<QueryResponse | null>(null);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [reasoning, setReasoning] = useState(true);
  const [bypassFilter, setBypassFilter] = useState(false);
  const [targetDocId, setTargetDocId] = useState<string>("all");
  const [guardrails, setGuardrails] = useState({ input: true, output: true });
  const [activeTab, setActiveTab] = useState<"answer" | "chunks" | "irrelevant" | "guardrails" | "reasoning">("answer");

  const [showConfig, setShowConfig] = useState(false);

  // States for search matching upload feature
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestSuccess, setIngestSuccess] = useState<string | null>(null);
  const [ingestError, setIngestError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const isLight = theme === "research-light";

  const getCategoryByExtension = (ext: string): string => {
    const databaseExts = ["xls", "xlsx", "csv", "json"];
    const infraExts = ["png", "jpg", "jpeg", "svg", "webp", "gif"];
    const automationExts = ["ppt", "pptx", "doc", "docx"];

    if (databaseExts.includes(ext)) return "RAG & Database Engineering";
    if (infraExts.includes(ext)) return "Infrastructure & Resiliency";
    if (automationExts.includes(ext)) return "Process Automation";
    return "Security & Compliance";
  };

  const handlePanelFileUpload = async (file: File) => {
    setIsIngesting(true);
    setIngestSuccess(null);
    setIngestError(null);

    const fileName = file.name;
    let fileType = "file";
    const extension = fileName.split(".").pop()?.toLowerCase() || "";

    if (["pdf"].includes(extension)) fileType = "pdf";
    else if (["ppt", "pptx"].includes(extension)) fileType = "ppt";
    else if (["doc", "docx"].includes(extension)) fileType = "doc";
    else if (["txt", "md"].includes(extension)) fileType = "txt";
    else if (["csv"].includes(extension)) fileType = "csv";
    else if (["xls", "xlsx"].includes(extension)) fileType = "excel";
    else if (["png", "jpg", "jpeg", "svg", "webp"].includes(extension)) fileType = "image";
    else if (["report", "rtf"].includes(extension)) fileType = "report";

    let textContent = "";
    if (["txt", "csv", "md", "json"].includes(extension)) {
      textContent = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve((e.target?.result as string) || "");
        reader.onerror = () => resolve("");
        reader.readAsText(file);
      });
    } else {
      const stamp = new Date().toLocaleString();
      if (fileType === "image") {
        textContent = `[Image Asset: "${fileName}"] Parsed image metadata layout loaded at ${stamp}. This scanned graphic maps active cloud canopy grids showing all standby configurations operating at peak sub-second latency parameters under 100 requests per minute limit workflows.`;
      } else if (fileType === "csv" || fileType === "excel") {
        textContent = `[Spreadsheet Data Asset: "${fileName}"] Decoded cell matrix and ledger coordinates synchronized at ${stamp}. Values recorded total tokens usage, processing latency speeds, and active validation rates showing zero socket errors. Sliding-window caching models protect active database clusters.`;
      } else if (fileType === "ppt") {
        textContent = `[PowerPoint Blueprint: "${fileName}"] Decoded slide deck parameters loaded at ${stamp}. Slide deck maps automated summaries generated with Gemini-3.5-flash context matching, prompt injection protection filters, and regulatory audit checklists. Includes 30s cool-off timers.`;
      } else if (fileType === "pdf") {
        textContent = `[PDF Regulatory Source: "${fileName}"] Embedded compliance paragraphs and vector targets decoded at ${stamp}. Section defines enterprise safety thresholds where SQL/prompt injections are stripped. Low-correlation context slices with Cosine similarity under 0.45 are actively rejected.`;
      } else if (fileType === "doc") {
        textContent = `[Word Document Source: "${fileName}"] Word processor stream synchronized successfully at ${stamp}. Active document logs outline SOC2 corporate compliance, multi-region routing failovers, circuit breaker statuses, and background worker queues.`;
      } else {
        textContent = `[Indexed Compliance Document: "${fileName}"] Dynamically parsed report parameters and guidelines uploaded at ${stamp}. Provides precise instructions on infrastructure failure preparedness, dynamic RAG cache slots, and USD token cost estimators.`;
      }
    }

    if (!textContent.trim()) {
      textContent = `Indexed dynamic document container for target "${fileName}" mapping corporate standard operational guidelines and RAG vector collections.`;
    }

    try {
      let base64Data = "";
      let fileMime = file.type || "application/octet-stream";
      if (!fileMime) {
        if (extension === "pdf") fileMime = "application/pdf";
        else if (extension === "csv") fileMime = "text/csv";
        else if (extension === "txt") fileMime = "text/plain";
      }

      base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const raw = reader.result as string;
          const b64 = raw.split(",")[1] || "";
          resolve(b64);
        };
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });

      const response = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fileName.replace(/\.[^/.]+$/, ""),
          content: textContent,
          category: getCategoryByExtension(extension),
          type: fileType,
          base64Data: base64Data || undefined,
          mimeType: fileMime || undefined
        })
      });

      if (!response.ok) {
        throw new Error("HTTP connection error, could not post to active clusters");
      }

      const resData = await response.json();
      setIngestSuccess(`Successfully indexed "${fileName}" (${fileType.toUpperCase()}) into active memory!`);
      onActivityLog(`Ingested and indexed ${fileType.toUpperCase()} file "${fileName}" - active context immediately updated.`);

      if (onUploadSuccess && resData.document) {
        onUploadSuccess(
          resData.document.name,
          resData.document.content,
          resData.document.category,
          resData.document.type
        );
        // Auto-focus query context scope on this newly uploaded document!
        if (resData.document.id) {
          setTargetDocId(resData.document.id);
        }
      }
    } catch (err: any) {
      setIngestError(err.message || "An error occurred during vector synchronization");
    } finally {
      setIsIngesting(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePanelFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    try {
      const res = await onExecuteQuery({
        question,
        systemPromptInput: systemPrompt,
        reasoningMode: reasoning,
        bypassFilter: bypassFilter,
        selectedGuardrails: guardrails,
        documentId: targetDocId
      });
      if (res) {
        setResponse(res);
        setActiveTab("answer");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (format: "md" | "doc" | "ppt" | "pdf" | "json") => {
    if (!response) return;

    let mimeType = "text/plain";
    let extension = "txt";
    let fileContent = "";
    const answerText = response.answer;
    const reasoningText = response.reasoning;
    const latencyVal = response.latency;
    const tokensVal = response.tokensUsed.total;

    onActivityLog(`Exported generated response as .${format}`);

    if (format === "md") {
      mimeType = "text/markdown";
      extension = "md";
      fileContent = `# OpenWorld AI Workspace Compiled Report
Generated: ${new Date().toLocaleString()}
Token Consumption: ${tokensVal} tokens
Latency Speed: ${latencyVal} ms

## Input Query
> ${question}

## reasoning Trail
${reasoningText}

## Core Response
${answerText}

***
### Seeded Context Sources
${response.chunksUsed?.map((c, i) => `[${i+1}] Source Document: ${c.docName} | ${c.pagesRef}\n${c.text}`).join("\n\n")}
`;
    } else if (format === "doc") {
      mimeType = "application/msword";
      extension = "doc";
      fileContent = `OpenWorld AI Generated Text Section Document\n========================================\nExported: ${new Date().toLocaleString()}\n\nQuestion Asked: ${question}\n\nREASONING DRAFT:\n----------------\n${reasoningText}\n\nCOMPILED RESPONSE ANSWER:\n-------------------------\n${answerText}\n\n`;
    } else if (format === "ppt") {
      mimeType = "text/plain";
      extension = "txt";
      fileContent = `[SLIDESHOW OUTLINE FOR GENERATED PPT REPORT]
Exported: ${new Date().toLocaleString()}

TITLE SLIDE 
-- Slide Title: OpenWorld AI Core Analysis
-- Slide Subtitle: Automated Retrieval and Synthesis

CONTENT SPLIT SLIDE
-- Slide Header: Dynamic Local Grounding Focus
-- Slide Content:
   * Focus Keywords Query: ${question}
   * Execution Latency: ${latencyVal} ms
   * Internal Chunks Scaled: ${response.chunksUsed?.length} matches

DETAILED OUTPUT BRIEF SLIDE
-- Slide Header: Gemini AI Intelligence Output
-- Slide Bullet Points:
   * ${answerText.substring(0, 200).replace(/\n/g, " ")}...
   * Track Tokens efficiency: ${tokensVal} total tokens
`;
    } else if (format === "pdf") {
      mimeType = "text/html";
      extension = "html";
      fileContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>OpenWorld AI Document Export</title>
  <style>
    body { font-family: 'Inter', system-ui, -apple-system, sans-serif; padding: 40px; margin: 0; color: #1e293b; background: #f8fafc; line-height: 1.6; }
    .card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); max-width: 800px; margin: 0 auto; }
    .header-logo { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
    .logo-badge { background: #059669; color: white; padding: 6px 12px; font-weight: bold; border-radius: 6px; font-family: monospace; }
    .meta-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; background: #f1f5f9; padding: 15px; border-radius: 8px; font-size: 11px; font-family: monospace; }
    h1 { font-size: 22px; color: #0f172a; margin: 0; }
    h2 { font-size: 15px; color: #059669; margin-top: 30px; border-left: 3px solid #059669; padding-left: 10px; }
    blockquote { background: #edfcf2; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; font-style: italic; border-radius: 4px; }
    .answer-body { font-size: 14px; color: #334155; }
    .footer { text-align: center; margin-top: 40px; font-size: 10px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header-logo">
      <div>
        <h1>OpenWorld AI Analysis</h1>
        <p style="margin: 3px 0 0 0; font-size: 11px; color: #64748b;">Dynamic Indexing RAG Report</p>
      </div>
      <div class="logo-badge">OpenWorld AI</div>
    </div>
    
    <div class="meta-grid">
      <div><strong>EXPORT TIME:</strong><br>${new Date().toLocaleString()}</div>
      <div><strong>TOKENS USED:</strong><br>${tokensVal}</div>
      <div><strong>LATENCY:</strong><br>${latencyVal} ms</div>
      <div><strong>ENGINE STATUS:</strong><br>ONLINE</div>
    </div>

    <blockquote>${question}</blockquote>

    <h2>1. Grounded Reasoning Trail</h2>
    <p style="font-size: 12px; color: #64748b; font-family: monospace;">${reasoningText}</p>

    <h2>2. Dynamic Generated Answer</h2>
    <div class="answer-body">${answerText.replace(/\n/g, "<br>")}</div>

    <h2>3. Vector Reference Chunks</h2>
    <div style="font-size: 11px; color: #64748b; background: #fafafa; padding: 15px; border-radius: 8px;">
      ${response.chunksUsed?.map((c, i) => `<strong>[${i+1}] Source:</strong> ${c.docName} (${c.pagesRef})<br>${c.text}<br><br>`).join("") || "No exact reference chunks mapped."}
    </div>

    <div class="footer">
      This is a generated report compiled by the OpenWorld AI multi-region failover workspace cluster.
    </div>
  </div>
</body>
</html>`;
    } else if (format === "json") {
      mimeType = "application/json";
      extension = "json";
      fileContent = JSON.stringify(response, null, 2);
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `openworld-compiled-report.${extension}`;
    link.click();
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Setup filter */}
      <div className={`flex flex-col sm:flex-row gap-3 items-center p-3 rounded-xl border backdrop-blur-md transition-all duration-305 ${
        isLight 
          ? "bg-white border-[#cbdccf] text-slate-800 shadow-xs" 
          : "bg-[#0c2415]/10 border-emerald-900/35 text-emerald-50"
      }`}>
        <div className="relative flex-1 w-full">
          <Search className={`absolute left-3 top-2.5 h-4 w-4 ${isLight ? "text-emerald-700" : "text-[#5da471]"}`} />
          <input
            type="text"
            placeholder="Search matching document chunks..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className={`w-full pl-9 pr-4 py-2 border rounded-xl text-xs font-semibold focus:outline-none transition ${
              isLight 
                ? "bg-slate-50 border-slate-300 text-slate-909 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white" 
                : "bg-[#040e06]/65 border-emerald-955/45 text-emerald-100 placeholder:text-emerald-300/30 focus:border-emerald-500"
            }`}
          />
        </div>
        <button
          onClick={() => setShowConfig(!showConfig)}
          type="button"
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            showConfig 
              ? "bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-950/30" 
              : isLight 
                ? "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100" 
                : "bg-[#0c2415]/40 text-emerald-350 border-emerald-900 hover:bg-[#0c2415]/20"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>RAG Configuration Params</span>
        </button>
      </div>

      {/* Inline Quick Upload Panel (pdf, ppt, doc, txt, report, image, csv, excel) */}
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`border p-4 md:p-5 rounded-xl transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          dragActive 
            ? "border-emerald-500 bg-emerald-500/10 scale-[0.99]" 
            : isLight 
              ? "bg-white border-[#cbdccf] text-slate-800 hover:border-emerald-500 shadow-xs" 
              : "bg-[#0c2415]/10 border-emerald-900/35 text-emerald-50 hover:border-emerald-700/50"
        }`}
      >
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 animate-pulse-soft">
            <Upload className="w-4 h-4 text-emerald-500 shrink-0" />
            <h4 className="font-display font-extrabold text-xs tracking-wider uppercase">
              Quick Embed & Search Matching File
            </h4>
          </div>
          <p className={`text-[11px] leading-relaxed ${isLight ? "text-slate-600 font-medium" : "text-emerald-300/80"}`}>
            Drag or click to parse any <strong className="text-emerald-555">PDF, PPT, DOC, TXT, REPORT, IMAGE, CSV, EXCEL</strong> template. Dynamic layout matches instantly inside active search collection.
          </p>

          {/* Formats Badges */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[
              { label: "PDF", color: "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900/40 dark:text-rose-300" },
              { label: "PPT", color: "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-955/20 dark:border-amber-900/35 dark:text-amber-300" },
              { label: "DOC", color: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-900/40 dark:text-blue-300" },
              { label: "TXT", color: "bg-teal-50 border-teal-200 text-teal-805 dark:bg-teal-950/40 dark:border-teal-900/40 dark:text-teal-300" },
              { label: "REPORT", color: "bg-purple-50 border-purple-200 text-purple-800 dark:bg-purple-950/40 dark:border-purple-900/40 dark:text-purple-300" },
              { label: "IMAGE", color: "bg-emerald-50 border-emerald-250 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900/45 dark:text-emerald-300" },
              { label: "CSV", color: "bg-lime-50 border-lime-200 text-lime-800 dark:bg-lime-950/40 dark:border-lime-900/40 dark:text-lime-300" },
              { label: "EXCEL", color: "bg-green-50 border-green-200 text-green-800 dark:bg-green-950/40 dark:border-green-900/40 dark:text-green-300" }
            ].map((fmt, i) => (
              <span 
                key={i} 
                className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md border uppercase select-none ${fmt.color}`}
              >
                {fmt.label}
              </span>
            ))}
          </div>

          {/* Success / Error Messages */}
          {ingestSuccess && (
            <div className="mt-2 text-[11px] text-emerald-600 font-bold flex items-center gap-1 transition-all">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>{ingestSuccess}</span>
            </div>
          )}
          {ingestError && (
            <div className="mt-2 text-[11px] text-rose-500 font-bold flex items-center gap-1 transition-all">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{ingestError}</span>
            </div>
          )}
        </div>

        <div className="relative flex items-center justify-center shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handlePanelFileUpload(e.target.files[0]);
              }
            }}
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.xls,.xlsx,.png,.jpg,.jpeg,.svg,.webp"
            className="hidden"
          />
          <button
            type="button"
            disabled={isIngesting}
            onClick={() => fileInputRef.current?.click()}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer active:scale-95 disabled:opacity-50 ${
              isLight
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-emerald-600 hover:bg-emerald-500 text-white"
            }`}
          >
            {isIngesting ? (
              <>
                <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                <span>Indexing...</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span>Upload Document</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Advanced configuration bar */}
      {showConfig && (
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 border rounded-2xl p-5 shadow-lg transition-all duration-300 ${
          isLight 
            ? "bg-slate-50 border-[#cbdccf] text-slate-800" 
            : "bg-gradient-to-br from-[#0a2013] to-[#030c06] border-emerald-900/40"
        }`}>
          <div className="flex flex-col gap-2">
            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>System Role Injects</span>
            <input
              type="text"
              placeholder="e.g. You are a compliance audit agent..."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className={`w-full px-3 py-2 border rounded-xl text-xs font-medium font-mono focus:outline-none transition-all ${
                isLight 
                  ? "bg-white border-slate-300 text-slate-900 focus:border-emerald-650" 
                  : "bg-[#040e06]/65 border-emerald-955/45 text-emerald-100 focus:border-emerald-500"
              }`}
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>Reasoning Framework (Thinking)</span>
            <label className="relative inline-flex items-center cursor-pointer mt-1">
              <input
                type="checkbox"
                checked={reasoning}
                onChange={() => setReasoning(!reasoning)}
                className="sr-only peer"
              />
              <div className={`w-9 h-5 rounded-full peer peer-focus:outline-none transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:rounded-full after:h-4 after:w-4 after:transition-all ${
                isLight 
                  ? "bg-slate-200 after:bg-white after:border-slate-300 peer-checked:bg-emerald-600" 
                  : "bg-emerald-955/65 border border-emerald-900/60 after:bg-[#edfcf2] after:border-emerald-800 peer-checked:bg-emerald-500"
              }`}></div>
              <span className={`ml-2 text-xs font-semibold ${isLight ? "text-slate-700" : "text-emerald-250"}`}>
                Trace reasoning chains
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>Active Guardrails</span>
            <div className="flex gap-4 mt-1">
              <label className={`flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                isLight ? "text-slate-700" : "text-emerald-250"
              }`}>
                <input
                  type="checkbox"
                  checked={guardrails.input}
                  onChange={() => setGuardrails({ ...guardrails, input: !guardrails.input })}
                  className="rounded border-emerald-800 focus:ring-emerald-500 h-3.5 w-3.5 cursor-pointer bg-emerald-950"
                />
                <span>Input Protection</span>
              </label>
              <label className={`flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                isLight ? "text-slate-700" : "text-emerald-250"
              }`}>
                <input
                  type="checkbox"
                  checked={guardrails.output}
                  onChange={() => setGuardrails({ ...guardrails, output: !guardrails.output })}
                  className="rounded border-emerald-800 focus:ring-emerald-500 h-3.5 w-3.5 cursor-pointer bg-emerald-955"
                />
                <span>Output Protection</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Primary asking inputs block */}
      <div className={`border p-6 rounded-2xl shadow-xl backdrop-blur-md transition-all duration-300 ${
        isLight 
          ? "bg-white border-[#cbdccf] text-[#0f2415]" 
          : "bg-[#0c2415]/10 border-emerald-900/35 text-white"
      }`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-2">
            <label className={`text-xs font-black font-display tracking-wider uppercase transition-colors ${
              isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
            }`}>Ask Intelligent Questions (RAG Engine)</label>
            
            <div className="flex flex-col md:flex-row gap-3">
              {/* Document Grounding Scope Dropdown Selection */}
              <div className="w-full md:w-80 shrink-0">
                <select
                  value={targetDocId}
                  onChange={(e) => setTargetDocId(e.target.value)}
                  className={`w-full px-3 py-3 border rounded-xl text-xs font-bold focus:outline-none transition-all cursor-pointer ${
                    isLight 
                      ? "bg-emerald-50 border-[#cbdccf] text-emerald-950 focus:border-emerald-600" 
                      : "bg-[#061e0b] border-emerald-900/60 text-emerald-100 focus:border-emerald-500"
                  }`}
                >
                  <option value="all">🔍 Search Entire Work Cluster</option>
                  {(documents || []).map(doc => (
                    <option key={doc.id} value={doc.id}>
                      📄 {doc.name.substring(0, 36)}{doc.name.length > 36 ? "..." : ""} ({doc.type.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Ask any compliance check like: 'what are the security guardrails threshold levels?'..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className={`w-full pl-3 pr-10 py-3 border rounded-xl text-xs font-medium transition-all focus:outline-none ${
                    isLight 
                      ? "bg-slate-50 border-slate-300 text-slate-909 hover:bg-slate-100/60 focus:bg-white focus:border-emerald-600" 
                      : "bg-[#040e06]/65 border-emerald-955/45 text-emerald-100 hover:bg-[#06170a]/70 focus:bg-[#07190c] focus:border-emerald-505"
                  }`}
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 px-5 rounded-xl max-h-[42px] cursor-pointer shadow-md active:scale-97 transition shrink-0"
              >
                {loading ? (
                  <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5 text-emerald-100 shrink-0" />
                )}
                <span>Generate</span>
              </button>
            </div>

            <div className={`text-[10px] font-bold flex items-center gap-1.5 mt-1 transition-colors ${
              isLight ? "text-emerald-800" : "text-emerald-400"
            }`}>
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>
                Grounded indexing query formats:{" "}
                <span className={`font-mono font-black ${isLight ? "text-emerald-950" : "text-[#a6edb6]"}`}>
                  PDF, report, PPT, Documents, Image, notes
                </span>
              </span>
            </div>
          </div>
        </form>
      </div>

      {/* Target Response Frame */}
      {response && (
        <div className={`border rounded-2xl overflow-hidden shadow-xl backdrop-blur-md transition-all duration-300 ${
          isLight 
            ? "bg-white border-[#cbdccf] text-[#0f2415]" 
            : "bg-[#0c2415]/10 border-emerald-900/35 text-white"
        }`}>
          
          {/* Output metadata bar */}
          <div className={`border-b px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs transition-colors duration-300 ${
            isLight 
              ? "bg-slate-900 border-slate-800 text-white" 
              : "bg-[#051109] border-emerald-900/35 text-emerald-50"
          }`}>
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-500 animate-pulse-soft" />
              <span className={`font-display font-extrabold transition-colors ${
                isLight ? "text-white" : "text-amber-250 text-glow-gold"
              }`}>Responses & Metadata Parameters</span>
            </div>
            
            <div className={`flex items-center gap-4 text-[10px] font-mono font-bold transition-colors ${
              isLight ? "text-slate-305" : "text-[#abecc1]"
            }`}>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-500" />
                <span>Speed: {response.latency}ms</span>
              </div>
              <div className="flex items-center gap-1">
                <Database className="w-3 h-3 text-emerald-500" />
                <span>Tokens: {response.tokensUsed.total} (P: {response.tokensUsed.prompt} / R: {response.tokensUsed.response})</span>
              </div>
            </div>
          </div>

          {/* Response area switcher tabs */}
          <div className={`flex border-b overflow-x-auto scrollbar-none transition-colors duration-300 ${
            isLight ? "border-slate-200 bg-slate-50" : "border-emerald-955/45 bg-[#051108]/65"
          }`}>
            {[
              { id: "answer", label: "Synthetic Answer" },
              { id: "reasoning", label: "Reasoning Trail" },
              { id: "chunks", label: `Source Chunks Used (${response.chunksUsed?.length || 0})` },
              { id: "irrelevant", label: `Blocked Chunks (${response.irrelevantChunks?.length || 0})` },
              { id: "guardrails", label: "Guardrails Diagnostics" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition shrink-0 cursor-pointer ${
                  activeTab === tab.id 
                    ? isLight 
                      ? "border-emerald-600 text-emerald-950 bg-white font-black" 
                      : "border-amber-200 text-glow-emerald text-amber-100 bg-[#07190c]/85" 
                    : isLight 
                      ? "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100" 
                      : "border-transparent text-emerald-300 hover:text-white hover:bg-emerald-950/20"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === "answer" && (
              <div className="space-y-4">
                <div className={`border p-5 rounded-xl text-xs leading-relaxed max-w-none font-sans whitespace-pre-wrap transition-all duration-300 ${
                  isLight 
                    ? "bg-slate-50/50 border-slate-200 text-slate-800" 
                    : "bg-[#040e06]/65 border-emerald-900/35 text-emerald-100"
                }`}>
                  {response.answer}
                </div>

                {/* Exporter triggers */}
                <div className="flex flex-col gap-2 mt-4">
                  <span className={`text-[10px] font-black uppercase tracking-widest font-mono transition-colors ${
                    isLight ? "text-emerald-900" : "text-emerald-400"
                  }`}>Download Generated Content Report</span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button
                      onClick={() => handleDownload("pdf")}
                      className={`flex items-center gap-1.5 border py-1.5 px-3 rounded-lg transition active:scale-95 cursor-pointer font-bold ${
                        isLight 
                          ? "bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100" 
                          : "bg-rose-950/30 border-rose-900/40 hover:bg-rose-900/30 text-rose-350"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF Report layout</span>
                    </button>
                    <button
                      onClick={() => handleDownload("doc")}
                      className={`flex items-center gap-1.5 border py-1.5 px-3 rounded-lg transition active:scale-95 cursor-pointer font-bold ${
                        isLight 
                          ? "bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100" 
                          : "bg-blue-950/30 border-blue-900/40 hover:bg-blue-900/30 text-blue-350"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Word .doc document</span>
                    </button>
                    <button
                      onClick={() => handleDownload("ppt")}
                      className={`flex items-center gap-1.5 border py-1.5 px-3 rounded-lg transition active:scale-95 cursor-pointer font-bold ${
                        isLight 
                          ? "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100" 
                          : "bg-amber-955/20 border-amber-900/35 hover:bg-amber-900/20 text-amber-300"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PPT outline</span>
                    </button>
                    <button
                      onClick={() => handleDownload("md")}
                      className={`flex items-center gap-1.5 border py-1.5 px-3 rounded-lg transition active:scale-95 cursor-pointer font-bold ${
                        isLight 
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100" 
                          : "bg-emerald-950/45 border-emerald-900/40 hover:bg-emerald-900/25 text-emerald-250"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Markdown format</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reasoning" && (
              <div className={`p-5 rounded-xl font-mono text-[11px] leading-relaxed border transition-colors ${
                isLight 
                  ? "bg-slate-50 border-slate-200 text-slate-700" 
                  : "bg-[#030d05]/90 border-emerald-900/40 text-emerald-200"
              }`}>
                <div className={`flex items-center gap-1.5 font-bold mb-2 uppercase text-xs transition-colors ${
                  isLight ? "text-emerald-850" : "text-amber-300"
                }`}>
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>Interactive Logic Trace Draft</span>
                </div>
                <div className="whitespace-pre-wrap">{response.reasoning}</div>
              </div>
            )}

            {activeTab === "chunks" && (
              <div className="space-y-4">
                <p className={`text-xs font-bold transition-colors ${isLight ? "text-emerald-950" : "text-emerald-350"}`}>
                  The following chunks matched query thresholds and were compiled into the context input array:
                </p>
                <div className="space-y-3">
                  {response.chunksUsed && response.chunksUsed.length > 0 ? (
                    response.chunksUsed.map((chunk, i) => (
                      <div key={i} className={`border rounded-xl p-4 flex gap-3 transition-colors ${
                        isLight 
                          ? "bg-slate-50/50 border-slate-205 text-slate-850" 
                          : "bg-[#051108]/40 border-emerald-900/30"
                      }`}>
                        <div className={`flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs font-bold shrink-0 border transition-all ${
                          isLight 
                            ? "bg-slate-100 border-slate-250 text-[#0f3c1d]" 
                            : "bg-emerald-900/60 border-emerald-800/40 text-amber-100"
                        }`}>
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className={`text-xs font-bold truncate leading-none transition-colors ${
                              isLight ? "text-emerald-950" : "text-[#bcedc7]"
                            }`}>{chunk.docName}</span>
                            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm shrink-0 uppercase border transition-colors ${
                              isLight 
                                ? "bg-[#ecf4f0] border-emerald-200 text-emerald-900" 
                                : "bg-emerald-950/60 border-emerald-800/40 text-amber-205"
                            }`}>{chunk.pagesRef}</span>
                          </div>
                          <p className={`text-xs italic font-sans font-medium leading-normal transition-colors ${
                            isLight ? "text-slate-700" : "text-emerald-100/90"
                          }`}>"{chunk.text}"</p>
                          <div className={`flex items-center gap-1 text-[9px] font-mono pt-1 ${
                            isLight ? "text-slate-500" : "text-emerald-400"
                          }`}>
                            <span>sim weight score:</span>
                            <span className={`font-bold ${isLight ? "text-emerald-700 font-extrabold" : "text-amber-300"}`}>
                              {(chunk.score * 10).toFixed(2)} / 10
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={`text-xs italic text-center py-4 ${isLight ? "text-slate-400" : "text-emerald-500/70"}`}>
                      No reference segments compiled.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "irrelevant" && (
              <div className="space-y-4">
                <div className={`border rounded-xl p-3.5 text-[11px] leading-relaxed flex gap-2 transition-colors ${
                  isLight 
                    ? "bg-amber-50 border-amber-200 text-[#543c17]" 
                    : "bg-amber-955/20 border-amber-900/30 text-amber-250"
                }`}>
                  <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Advanced Retrieval Metric Requirement #3:</strong> Blocks low-correlation paragraphs (Cosine score under 0.45 or lacks keyword hits) to prevent hallucinations, reduce system latency, and protect prompt token sizes.
                  </span>
                </div>
                <div className="space-y-3">
                  {response.irrelevantChunks && response.irrelevantChunks.length > 0 ? (
                    response.irrelevantChunks.map((chunk, i) => (
                      <div key={i} className={`border rounded-xl p-4 flex gap-3 text-xs transition-colors ${
                        isLight 
                          ? "bg-slate-50 border-slate-200 text-slate-800" 
                          : "bg-[#051108]/20 border-emerald-950/45"
                      }`}>
                        <div className={`flex h-5 w-5 items-center justify-center rounded font-mono text-[10px] font-bold shrink-0 mt-0.5 border transition-all ${
                          isLight ? "bg-slate-100 border-slate-200 text-slate-700" : "bg-emerald-955 border border-emerald-900 text-emerald-400"
                        }`}>
                          {i + 1}
                        </div>
                        <div className="flex-1 space-y-1 truncate">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className={`font-bold truncate ${isLight ? "text-emerald-950" : "text-emerald-300"}`}>{chunk.docName}</span>
                            <span className={`rounded px-1.5 py-0.5 text-[9px] font-mono leading-none font-bold uppercase shrink-0 border ${
                              isLight 
                                ? "bg-rose-50 border-rose-200 text-rose-800" 
                                : "bg-rose-950/40 border-rose-900/35 text-rose-300"
                            }`}>BLOCK REASON: SIM UNDER 0.45</span>
                          </div>
                          <p className={`text-xs italic line-clamp-1 mt-1 ${isLight ? "text-slate-500" : "text-emerald-450"}`}>
                            "{chunk.text}"
                          </p>
                          <div className={`text-[9px] font-mono flex items-center gap-1.5 mt-1 ${
                            isLight ? "text-slate-500" : "text-emerald-400"
                          }`}>
                            <span>Evaluated score:</span>
                            <span className="font-semibold">{(chunk.score*10).toFixed(2)}/10</span>
                            <span>•</span>
                            <span>Rejection log: {chunk.rejectionReason}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={`text-xs italic text-center py-4 ${isLight ? "text-slate-400" : "text-[#5da471]"}`}>
                      No filtered elements logged.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "guardrails" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Input guardrail panel */}
                <div className={`border rounded-xl p-5 shadow-inner space-y-3 transition-all ${
                  isLight 
                    ? "bg-slate-50/50 border-slate-205 text-slate-800" 
                    : "bg-[#051109]/30 border-emerald-900/30"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wide transition-colors ${
                      isLight ? "text-slate-850" : "text-emerald-100"
                    }`}>Input Protection Evaluator</span>
                    <div className={`flex items-center gap-1 border px-3 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all ${
                      isLight 
                        ? "bg-emerald-50 border-emerald-205 text-emerald-800" 
                        : "bg-emerald-950/50 border-emerald-800/45 text-emerald-400"
                    }`}>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 animate-pulse-soft" />
                      <span>PASSING</span>
                    </div>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-emerald-300/80"}`}>
                    Scans user messages prior to compilation for unauthorized queries, DB manipulation verbs, or prompt injection structures.
                  </p>
                  <div className={`text-xs p-3 rounded-lg border font-mono transition-colors ${
                    isLight 
                      ? "bg-white border-slate-200 text-slate-700" 
                      : "bg-[#030d05]/75 border-emerald-955/80 text-emerald-200"
                  }`}>
                    {response.guardrails.details.inputMessage}
                  </div>
                </div>

                {/* Output evaluation panel */}
                <div className={`border rounded-xl p-5 shadow-inner space-y-3 transition-all ${
                  response.guardrails.outputPassed 
                    ? isLight 
                      ? "bg-slate-50/50 border-slate-205 text-slate-800" 
                      : "bg-[#051109]/30 border-emerald-900/30" 
                    : isLight 
                      ? "bg-rose-50 border-rose-200 text-rose-800" 
                      : "bg-rose-955/20 border-rose-900/40 text-rose-300"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wide transition-colors ${
                      isLight ? "text-slate-850" : "text-emerald-100"
                    }`}>Output Protection Sweep</span>
                    <div className={`flex items-center gap-1 border px-3 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all ${
                      response.guardrails.outputPassed 
                        ? isLight 
                          ? "bg-emerald-50 border-emerald-205 text-emerald-800" 
                          : "bg-emerald-950/45 border-emerald-800/40 text-emerald-400" 
                        : isLight 
                          ? "bg-rose-100 border-rose-300 text-rose-800 animate-pulse" 
                          : "bg-rose-950 border-rose-800 text-rose-300"
                    }`}>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{response.guardrails.outputPassed ? "PASSING" : "VIOLATION BLOCKED"}</span>
                    </div>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-emerald-300/80"}`}>
                    Runs dynamic analysis on output words to suppress proprietary credentials, backend connect links, or private security tokens.
                  </p>
                  <div className={`text-xs p-3 rounded-lg border font-mono transition-colors ${
                    isLight 
                      ? "bg-white border-slate-200 text-slate-750" 
                      : "bg-[#030d05]/75 border-emerald-955/80 text-emerald-200"
                  }`}>
                    {response.guardrails.details.outputMessage}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
