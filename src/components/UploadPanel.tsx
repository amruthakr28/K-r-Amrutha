import React, { useState, useRef } from "react";
import { 
  Upload, 
  File, 
  Layers, 
  CheckCircle2, 
  X, 
  Sparkles, 
  Plus, 
  FileText 
} from "lucide-react";
import { Theme } from "../types";

interface UploadPanelProps {
  onUploadSuccess: (name: string, content: string, category: string, type: string) => void;
  onActivityLog: (message: string) => void;
  theme: Theme;
}

export default function UploadPanel({ onUploadSuccess, onActivityLog, theme }: UploadPanelProps) {
  const [dragActive, setDragActive] = useState(false);
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("Security & Compliance");
  const [docType, setDocType] = useState("pdf");
  const [pasteContent, setPasteContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLight = theme === "research-light";

  const categories = [
    "Security & Compliance",
    "Infrastructure & Resiliency",
    "RAG & Database Engineering",
    "Process Automation",
    "Business Operational Rules"
  ];

  const fileTypes = [
    { id: "pdf", label: "PDF Document" },
    { id: "doc", label: "Word (doc)" },
    { id: "ppt", label: "Slides (ppt)" },
    { id: "notes", label: "Notes file" }
  ];

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file) return;
    setDocName(file.name.replace(/\.[^/.]+$/, ""));
    setSelectedFile(file);

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (["pdf", "doc", "docx", "ppt", "pptx", "txt", "csv", "xls", "xlsx", "png", "jpg", "jpeg"].includes(ext)) {
      setDocType(
        ext.startsWith("ppt") 
          ? "ppt" 
          : ext.startsWith("doc") 
            ? "doc" 
            : ext.startsWith("xls") || ext === "csv" 
              ? "notes" 
              : "pdf"
      );
    }

    // Try parsing light textual files right inside the preview grid
    if (["txt", "csv", "md", "json"].includes(ext)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          setPasteContent(text);
          onActivityLog(`Parsed text content of '${file.name}'`);
        }
      };
      reader.readAsText(file);
    } else {
      setPasteContent(`[Binary Content File Loaded: ${file.name}]\nMIME: ${file.type || "application/octet-stream"} (${(file.size / 1024).toFixed(1)} KB)\nExtracted text coordinates will generate automatically via Gemini cluster on server upload.`);
      onActivityLog(`Queued binary file '${file.name}' for server-side Gemini OCR parsing.`);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!docName.trim()) {
      setErrorText("Document name is required");
      return;
    }
    if (!pasteContent.trim() && !selectedFile) {
      setErrorText("Document contents are required. Drag a file or paste text below.");
      return;
    }

    setUploading(true);

    try {
      let base64Data = "";
      let fileMime = "";

      if (selectedFile) {
        fileMime = selectedFile.type || "application/octet-stream";
        // Force popular/general mime mappings if empty
        if (!fileMime) {
          const ext = selectedFile.name.split(".").pop()?.toLowerCase();
          if (ext === "pdf") fileMime = "application/pdf";
          else if (ext === "csv") fileMime = "text/csv";
          else if (ext === "txt") fileMime = "text/plain";
        }

        base64Data = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const raw = reader.result as string;
            const b64 = raw.split(",")[1] || "";
            resolve(b64);
          };
          reader.onerror = () => resolve("");
          reader.readAsDataURL(selectedFile);
        });
      }

      const response = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName,
          content: pasteContent,
          category: docCategory,
          type: docType,
          base64Data: base64Data || undefined,
          mimeType: fileMime || undefined
        })
      });

      if (!response.ok) {
        throw new Error("Failed to upload to dynamic memory cluster");
      }

      const data = await response.json();
      const finalDocContent = data.document?.content || pasteContent;

      onUploadSuccess(docName, finalDocContent, docCategory, docType);
      setSuccess(true);
      
      // Reset forms
      setDocName("");
      setPasteContent("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      
      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (err: any) {
      setErrorText(err.message || "An error occurred");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`border p-6 rounded-2xl shadow-xl backdrop-blur-md transition-all duration-300 ${
      isLight 
        ? "bg-white border-[#cbdccf] text-[#0f2415]" 
        : "bg-[#0c2415]/10 border-emerald-900/35 text-white"
    }`}>
      <div className={`flex items-center justify-between mb-4 pb-2 border-b transition-colors duration-300 ${
        isLight ? "border-emerald-100" : "border-emerald-950/40"
      }`}>
        <div>
          <h3 className={`font-display font-black tracking-widest text-sm uppercase transition-colors ${
            isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
          }`}>Upload Documents & Update Memory Index</h3>
          <p className={`text-xs mt-0.5 transition-colors ${isLight ? "text-slate-600 font-medium" : "text-emerald-350"}`}>
            Supports PDF parsing, PPT layout texts, doc streams, and customized manual pasting.
          </p>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase transition-all duration-300 ${
          isLight 
            ? "bg-emerald-50 border border-emerald-200 text-emerald-800" 
            : "bg-[#071d0e] border border-emerald-800/40 text-emerald-400 animate-pulse-soft"
        }`}>
          <Layers className="w-3" />
          <span>CRUD Pipeline</span>
        </div>
      </div>

      {success && (
        <div className={`mb-4 flex items-center gap-2 border rounded-xl p-3 text-xs transition duration-300 ${
          isLight 
            ? "bg-emerald-50 border-emerald-300 text-emerald-900" 
            : "bg-emerald-900/30 border-emerald-700/40 text-[#cbffd6]"
        }`}>
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <div>
            <span className="font-bold">Successfully Indexed!</span> Document content has been split into chunks and registered. RAG models are immediately updated with this knowledge base.
          </div>
        </div>
      )}

      {errorText && (
        <div className={`mb-4 border rounded-xl p-3 text-xs transition duration-350 ${
          isLight 
            ? "bg-rose-50 border-rose-300 text-rose-950" 
            : "bg-rose-955/20 border-rose-900/40 text-rose-300"
        }`}>
          {errorText}
        </div>
      )}

      <form onSubmit={handleUploadSubmit} className="space-y-4">
        {/* Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>Document Title</label>
            <input
              type="text"
              placeholder="e.g. AuditPolicyV5"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className={`px-3.5 py-2.5 border rounded-xl text-xs font-semibold focus:outline-none transition-all font-mono ${
                isLight 
                  ? "bg-slate-50 border-slate-305 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white" 
                  : "bg-[#040e06]/65 border-emerald-955/45 text-emerald-100 placeholder:text-emerald-300/30 focus:border-emerald-500"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>Category Segment</label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className={`px-3 py-2.5 border rounded-xl text-xs font-bold focus:outline-none transition-all cursor-pointer ${
                isLight 
                  ? "bg-slate-50 border-slate-305 text-slate-900 focus:border-emerald-600 focus:bg-white" 
                  : "bg-[#040e06]/65 border-emerald-955/45 text-emerald-100 focus:border-emerald-500"
              }`}
            >
              {categories.map((cat, i) => (
                <option key={i} value={cat} className={isLight ? "bg-white text-slate-900 font-semibold" : "bg-[#051108] text-emerald-100"}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>Type Format</label>
            <div className="grid grid-cols-4 gap-1.5">
              {fileTypes.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setDocType(t.id)}
                  className={`py-2 px-1 text-center rounded-xl border text-[10px] font-bold uppercase transition shrink-0 cursor-pointer ${
                    docType === t.id
                      ? "bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-950/30"
                      : isLight 
                        ? "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100" 
                        : "border-emerald-955 bg-[#040e06]/40 text-emerald-250 hover:bg-emerald-900/15"
                  }`}
                >
                  {t.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Drag & Drop zone + Paste Box combo layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          {/* File drag zone */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[140px] transition-all duration-300 ${
              dragActive 
                ? "border-emerald-500 bg-emerald-500/10 scale-[0.99] shadow-inner" 
                : isLight 
                  ? "border-[#bad3c1] bg-slate-50 hover:border-emerald-600 hover:bg-emerald-50/30" 
                  : "border-emerald-955/65 bg-[#040e06]/45 hover:border-emerald-805 hover:bg-[#06180c]/55"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInput}
              className="hidden"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
            />
            <div className={`flex h-10 w-10 items-center justify-center rounded-full transition duration-300 ${
              isLight ? "bg-emerald-50 border border-emerald-250 text-emerald-700" : "bg-emerald-950 border border-emerald-800/40 text-emerald-400"
            }`}>
              <Upload className="w-5 h-5" />
            </div>
            <p className={`text-xs font-bold transition-colors ${isLight ? "text-slate-800" : "text-emerald-100"}`}>
              Drag & Drop knowledge file here
            </p>
            <p className={`text-[10px] font-medium mt-1 transition-colors ${isLight ? "text-slate-550" : "text-emerald-400/90"}`}>
              Accepts PDF, DOCX, PPTX, or TXT file schemas
            </p>
          </div>

          {/* Pasted text section */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className={`text-[10px] font-black uppercase tracking-widest font-mono transition-colors ${
                isLight ? "text-emerald-900" : "text-emerald-400"
              }`}>Paste Raw Document Text Content</label>
              <span className={`text-[9px] font-mono font-bold transition-colors ${
                isLight ? "text-emerald-700 font-black" : "text-emerald-450"
              }`}>
                {pasteContent.split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
            <textarea
              placeholder="Paste regulatory compliance chapters, server failover schedules, or standard business code instructions here..."
              value={pasteContent}
              onChange={(e) => setPasteContent(e.target.value)}
              rows={5}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-xs font-mono focus:outline-none transition-all ${
                isLight 
                  ? "bg-slate-50 border-slate-300 text-slate-905 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white" 
                  : "bg-[#040e06]/65 border-emerald-955/45 text-[#30f26b] focus:border-emerald-505 placeholder:text-emerald-300/25 text-glow-emerald"
              }`}
            />
          </div>

        </div>

        {/* Submit */}
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={uploading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md cursor-pointer transition active:scale-97 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                <span>Chunking, Indexing & Simulating Vectors...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0 font-black" />
                <span>Inject Document & Chunk Index (CRUD)</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
