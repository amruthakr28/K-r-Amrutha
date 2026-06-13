import React from "react";
import { 
  Files, 
  Layers, 
  FileSpreadsheet, 
  Cpu 
} from "lucide-react";
import { Theme } from "../types";

interface MetricsProps {
  stats: {
    totalDocuments: number;
    totalPages: number;
    totalChunks: number;
    totalTokens: number;
    averageLatency: number;
    savedDocumentsCount: number;
  };
  geminiOnline: boolean;
  queriesRun: number;
  theme: Theme;
}

export default function MetricCards({ stats, geminiOnline, queriesRun, theme }: MetricsProps) {
  const isLight = theme === "research-light";

  const cards = [
    {
      id: "docs",
      title: "Documents",
      value: stats.totalDocuments,
      subtitle: `${stats.totalPages.toLocaleString()} Pages Indexed`,
      icon: Files,
      color: "from-emerald-500 via-emerald-600 to-teal-600",
      bgLight: isLight ? "bg-[#ecf4f0] text-emerald-800 border border-[#cbdccf]" : "bg-emerald-950/40 text-emerald-400 border border-emerald-800/40",
      accent: "Auto-Reindexing active",
    },
    {
      id: "chunks",
      title: "Chunks Index",
      value: `${(stats.totalChunks).toLocaleString()}`,
      subtitle: "Dynamic Substrings",
      icon: Layers,
      color: "from-teal-500 via-emerald-600 to-amber-400",
      bgLight: isLight ? "bg-[#ecf4f0] text-[#124d27] border border-[#cbdccf]" : "bg-emerald-950/40 text-teal-400 border border-teal-900/30",
      accent: "Relevance Score > 0.45",
    },
    {
      id: "reports",
      title: "Reports Generated",
      value: queriesRun,
      subtitle: "Saved Q&A Answers",
      icon: FileSpreadsheet,
      color: "from-amber-400 via-emerald-600 to-teal-600",
      bgLight: isLight ? "bg-[#ecf4f0] text-[#69501d] border border-[#cbdccf]" : "bg-emerald-950/40 text-amber-200 border border-emerald-800/45",
      accent: "Instant PPT/PDF exports",
    },
    {
      id: "engine",
      title: "Gemini AI Engine",
      value: geminiOnline ? "ACTIVE" : "FAILOVER",
      subtitle: geminiOnline ? "gemini-3.5-flash" : "Local Standby Engine",
      icon: Cpu,
      color: geminiOnline ? "from-emerald-500 via-teal-400 to-amber-300" : "from-amber-500 to-rose-600",
      bgLight: geminiOnline 
        ? isLight ? "bg-[#ecf4f0] text-emerald-800 border border-[#cbdccf]" : "bg-emerald-900/35 text-amber-200 border border-emerald-700/50" 
        : isLight ? "bg-rose-50 text-rose-800 border border-rose-250" : "bg-rose-955/30 text-rose-300 border border-rose-900/40",
      accent: geminiOnline ? "Dual Security Guardrails" : "Offline Resilience mode",
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className={`group relative overflow-hidden rounded-2xl border backdrop-blur-md p-5 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-emerald-600 hover:-translate-y-1 ${
              isLight 
                ? "bg-white border-[#cbdccf] shadow-emerald-950/5" 
                : "border-emerald-900/30 bg-emerald-950/20 shadow-black/40 hover:border-emerald-700/50"
            }`}
          >
            {/* Top gradient highlight decoration on hover */}
            <div className={`absolute top-0 left-0 h-[3px] w-full bg-gradient-to-r ${card.color} opacity-30 group-hover:opacity-100 transition-opacity`} />
            
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className={`text-[10px] font-black uppercase tracking-widest font-sans transition-colors ${
                  isLight ? "text-emerald-850" : "text-[#5c9d6f]"
                }`}>
                  {card.title}
                </span>
                <span className={`text-3xl font-display font-black tracking-tight mt-1 transition-colors ${
                  isLight ? "text-emerald-950" : "text-amber-150 text-glow-emerald"
                }`}>
                  {card.value}
                </span>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 shadow-inner ${card.bgLight}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>

            <div className={`mt-4 flex flex-col gap-1 border-t pt-3 transition-colors duration-300 ${isLight ? "border-emerald-100/60" : "border-emerald-900/20"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${isLight ? "text-slate-705" : "text-emerald-100"}`}>{card.subtitle}</span>
                <span className={`font-mono text-[9px] font-bold ${isLight ? "text-emerald-700" : "text-emerald-450/80"}`}>{card.accent}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
