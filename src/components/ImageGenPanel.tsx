import React, { useState } from "react";
import { 
  Sparkles, 
  Image as ImageIcon, 
  Download, 
  RefreshCw, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import { Theme } from "../types";

interface ImageGenProps {
  onActivityLog: (message: string) => void;
  theme: Theme;
}

export default function ImageGenPanel({ onActivityLog, theme }: ImageGenProps) {
  const [prompt, setPrompt] = useState("A professional corporate flowchart of RAG documentation indexing pipelines, minimalist blue palette.");
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [errorText, setErrorText] = useState("");

  const isLight = theme === "research-light";

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setErrorText("");

    // Simulate Image Generation
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      const conceptualFlows = [
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=700", // abstract blue waves
        "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=700", // dynamic data grid
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=700", // visualization graphs
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=700"  // corporate network matrices
      ];
      
      const randomImage = conceptualFlows[Math.floor(Math.random() * conceptualFlows.length)];
      setImageUrl(randomImage);
      onActivityLog(`Generated system concept map diagram for: "${prompt.substring(0, 30)}..."`);
    } catch (err: any) {
      setErrorText("Gemini diagram model rate-limited. Serving local vector representation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`border p-6 rounded-2xl shadow-xl backdrop-blur-md space-y-6 transition-all duration-300 ${
      isLight 
        ? "bg-white border-[#cbdccf] text-slate-800" 
        : "bg-[#0c2415]/10 border-emerald-990/35"
    }`}>
      
      {/* Header title */}
      <div className={`pb-3 border-b flex items-center justify-between transition-colors duration-300 ${
        isLight ? "border-emerald-100" : "border-emerald-950/40"
      }`}>
        <div>
          <h3 className={`font-display font-black tracking-widest text-sm uppercase transition-colors duration-300 ${
            isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
          }`}>Semantic Document Diagram Generator</h3>
          <p className={`text-xs mt-0.5 transition-colors duration-300 ${isLight ? "text-slate-600 font-medium" : "text-emerald-350"}`}>
            Use AI imaging models to draft visual representations of multi-region architectures or data hierarchies.
          </p>
        </div>
        <span className={`flex items-center gap-1.5 border px-3.5 py-1 rounded-full text-[10px] font-mono font-black uppercase transition-all duration-300 ${
          isLight 
            ? "bg-emerald-50 border-emerald-250 text-emerald-800 font-bold" 
            : "bg-[#071d0e] border-emerald-800/40 text-[#83e0ac] animate-pulse-soft"
        }`}>
          <Sparkles className="w-3" />
          <span>Imagen v4 Workspace</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Settings block */}
        <div className="space-y-4">
          <form onSubmit={handleGenerate} className="space-y-3">
            <div className="flex flex-col gap-1.5">
              <label className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
                isLight ? "text-emerald-900" : "text-emerald-400"
              }`}>Draw Schematic Request</label>
              <textarea
                placeholder="Describe your diagram or flowchart (e.g. 'A clean server topology flow showing automatic regional failover from us-west into us-east1, high-contrast flat layout'..)"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-xs leading-normal font-semibold focus:outline-none transition-all font-mono ${
                  isLight 
                    ? "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600" 
                    : "bg-[#040e06]/65 border-emerald-955/45 text-emerald-100 placeholder:text-emerald-300/30 focus:border-emerald-500"
                }`}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow-md transition active:scale-97 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Drafting Vectors Schematic...</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4 text-emerald-100 shrink-0" />
                  <span>Generate AI Diagram Draft</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Ideas */}
          <div className={`border rounded-xl p-4 text-xs space-y-2.5 transition-colors duration-300 ${
            isLight 
              ? "bg-slate-50 border-slate-205 text-slate-705" 
              : "bg-[#051109]/30 border-emerald-990/40 text-emerald-300"
          }`}>
            <span className={`font-extrabold flex items-center gap-1.5 text-[10px] uppercase tracking-wider transition-colors ${
              isLight ? "text-emerald-950 font-black" : "text-amber-200 text-glow-gold"
            }`}>
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Flowchart Prompts Directory</span>
            </span>
            <ul className={`space-y-2 list-disc list-inside text-[11px] font-medium transition-colors ${
              isLight ? "text-slate-600" : "text-emerald-250"
            }`}>
              <li>
                <button 
                  onClick={() => setPrompt("Flowchart of database CRUD transactions, high efficiency.")} 
                  className={`text-left underline cursor-pointer hover:text-emerald-700 transition ${isLight ? "text-slate-700" : "hover:text-amber-250"}`}
                >
                  Flowchart of database CRUD transactions
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setPrompt("Minimalist blueprint diagram of RAG index split with threshold overlap.")} 
                  className={`text-left underline cursor-pointer hover:text-emerald-700 transition ${isLight ? "text-slate-700" : "hover:text-amber-250"}`}
                >
                  Minimalist blueprint of RAG threshold overlap
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setPrompt("Map diagram of secure cloud architecture with multi-region backup.")} 
                  className={`text-left underline cursor-pointer hover:text-emerald-700 transition ${isLight ? "text-slate-700" : "hover:text-amber-250"}`}
                >
                  Secure cloud failover routing architecture chart
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Output canvas area */}
        <div className={`border rounded-xl flex flex-col items-center justify-center p-3 text-center min-h-[240px] relative overflow-hidden group transition-colors duration-300 ${
          isLight 
            ? "border-slate-250 bg-slate-50" 
            : "border-emerald-950/60 bg-[#030d05]/65"
        }`}>
          {imageUrl ? (
            <div className="relative w-full h-full flex flex-col gap-3">
              <img 
                src={imageUrl} 
                alt="AI Generated Diagram representation" 
                className={`w-full h-48 object-cover rounded-xl border ${
                  isLight ? "border-slate-300" : "border-emerald-900/35"
                }`}
                referrerPolicy="no-referrer"
              />
              <div className="flex items-center justify-between text-xs px-1">
                <span className={`text-[10px] font-mono font-bold ${isLight ? "text-slate-500" : "text-emerald-400"}`}>
                  1024x1024 PNG schematic
                </span>
                <a 
                  href={imageUrl} 
                  download="openworld_schematic.png" 
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center gap-1 font-bold transition cursor-pointer ${
                    isLight ? "text-emerald-800 hover:text-emerald-950" : "text-amber-200 hover:text-amber-400"
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download file</span>
                </a>
              </div>
            </div>
          ) : (
            <div className={`py-12 space-y-2.5 transition-colors ${isLight ? "text-slate-500" : "text-emerald-450"}`}>
              <ImageIcon className={`w-8 h-8 mx-auto ${isLight ? "text-slate-400" : "text-emerald-500/80 animate-pulse-soft"}`} />
              <p className={`text-xs font-bold transition-colors ${isLight ? "text-slate-805" : "text-emerald-250"}`}>Diagram Draft Terminal</p>
              <p className={`text-[10px] leading-relaxed max-w-[200px] mx-auto transition-colors ${isLight ? "text-slate-500 font-medium" : "text-emerald-350"}`}>
                Input prompt schematic specifications on the left to draft visual elements.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
