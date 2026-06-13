import React from "react";
import { 
  TrendingUp, 
  Clock, 
  ShieldCheck, 
  Layers, 
  Cpu, 
  BarChart, 
  Sparkles,
  Zap,
  Activity
} from "lucide-react";
import { TokenRecord, Stats, Theme } from "../types";

interface AnalyticsProps {
  stats: Stats;
  theme: Theme;
}

export default function AnalyticsPanel({ stats, theme }: AnalyticsProps) {
  const isLight = theme === "research-light";
  const tokenList = stats.tokenHistory || [];
  
  // Custom SVG coordinates for token trends line path
  const width = 500;
  const height = 150;
  const padding = 20;

  const maxVal = Math.max(...tokenList.map(t => t.tokens), 50000);
  const minVal = Math.min(...tokenList.map(t => t.tokens), 0);

  const getPointsStr = () => {
    if (tokenList.length === 0) return "";
    return tokenList.map((record, i) => {
      const x = padding + (i * (width - 2 * padding) / (tokenList.length - 1));
      const percentage = (record.tokens - minVal) / (maxVal - minVal || 1);
      const y = height - padding - (percentage * (height - 2 * padding));
      return `${x},${y}`;
    }).join(" ");
  };

  const points = getPointsStr();

  // Metrics configurations
  const analyticsMetrics = [
    {
      title: "Average Generation Latency",
      value: `${stats.averageLatency} ms`,
      desc: "Sub-second database vector matching speed",
      icon: Clock,
      color: isLight 
        ? "text-emerald-805 bg-emerald-50 border border-emerald-200" 
        : "text-amber-200 bg-[#06180c] border border-emerald-900/50",
      textColor: isLight ? "text-emerald-950" : "text-amber-100"
    },
    {
      title: "Guardrails Protection Ratio",
      value: "100.0%",
      desc: "Zero security violations escaped",
      icon: ShieldCheck,
      color: isLight 
        ? "text-teal-700 bg-teal-50 border border-teal-200" 
        : "text-emerald-400 bg-[#06180c] border border-emerald-900/50",
      textColor: isLight ? "text-emerald-950" : "text-amber-100"
    },
    {
      title: "Total Memory Scale",
      value: "6,000 pages",
      desc: "Index of active workflow schemas",
      icon: Layers,
      color: isLight 
        ? "text-indigo-700 bg-indigo-50 border border-indigo-200" 
        : "text-[#83e0ac] bg-[#06180c] border border-emerald-900/50",
      textColor: isLight ? "text-emerald-950" : "text-amber-100"
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className={`pb-3 border-b flex items-center justify-between transition-colors duration-300 ${
        isLight ? "border-emerald-100" : "border-emerald-950/40"
      }`}>
        <div>
          <h3 className={`font-display font-black tracking-widest text-sm uppercase transition-colors duration-300 ${
            isLight ? "text-emerald-950" : "text-amber-200 text-glow-gold"
          }`}>Visual Analytics (Dashboard Stats Panel)</h3>
          <p className={`text-xs mt-0.5 transition-colors ${
            isLight ? "text-slate-600 font-medium" : "text-emerald-350"
          }`}>Real-time system health, token tracking, and database response parameters.</p>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-mono font-bold transition-colors ${
          isLight ? "text-emerald-800" : "text-[#a6edb6]"
        }`}>
          <Activity className={`w-4 h-4 animate-pulse ${isLight ? "text-emerald-600" : "text-emerald-450"}`} />
          <span>Stream Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Token consumption trend SVG chart */}
        <div className={`border p-5 rounded-2xl shadow-lg lg:col-span-2 space-y-4 backdrop-blur-md transition-all duration-300 ${
          isLight 
            ? "bg-white border-[#cbdccf] text-slate-800" 
            : "bg-emerald-955/10 border-emerald-900/35"
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className={`text-xs font-black uppercase tracking-widest transition-colors ${
                isLight ? "text-emerald-900" : "text-emerald-400"
              }`}>Historical Token Consumption Rate</span>
              <span className={`text-[10px] mt-0.5 transition-colors ${
                isLight ? "text-slate-500 font-medium" : "text-emerald-350"
              }`}>Prompt and generation tokens indexed over previous active logs</span>
            </div>
            
            <div className={`border rounded-xl px-3 py-1 font-mono text-[10px] font-black transition-colors ${
              isLight ? "bg-slate-50 border-slate-200 text-emerald-850" : "bg-emerald-955/35 border-emerald-900/40 text-amber-205"
            }`}>
              Max: {maxVal.toLocaleString()} tokens
            </div>
          </div>

          {/* Core SVG graph */}
          <div className={`relative border rounded-2xl p-2.5 h-44 flex items-center justify-center transition-colors ${
            isLight ? "border-slate-200 bg-slate-50/50" : "border-emerald-950/45 bg-[#040e06]/65"
          }`}>
            {tokenList.length < 2 ? (
              <div className={`text-xs font-bold ${isLight ? "text-slate-400" : "text-emerald-450"}`}>
                Accumulating search query tokens...
              </div>
            ) : (
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                {/* Grid guidelines */}
                <line 
                  x1={padding} y1={height/2} x2={width-padding} y2={height/2} 
                  stroke={isLight ? "#ddeddf" : "#0c2312"} strokeWidth="1" strokeDasharray="3" 
                />
                <line 
                  x1={padding} y1={height-padding} x2={width-padding} y2={height-padding} 
                  stroke={isLight ? "#cbdccf" : "#11331a"} strokeWidth="1.5" 
                />

                {/* Shaded Area */}
                <path
                  d={`M ${padding},${height - padding} L ${points} L ${width - padding},${height - padding} Z`}
                  fill="url(#forestGrad)"
                  opacity={isLight ? "0.15" : "0.22"}
                />

                {/* Line Path */}
                <polyline
                  fill="none"
                  stroke={isLight ? "#10b981" : "#fbbf24"}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />

                {/* Interactive circles */}
                {tokenList.map((t, idx) => {
                  const x = padding + (idx * (width - 2 * padding) / (tokenList.length - 1));
                  const percentage = (t.tokens - minVal) / (maxVal - minVal || 1);
                  const y = height - padding - (percentage * (height - 2 * padding));
                  return (
                    <g key={idx} className="group/dot cursor-pointer">
                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        className={isLight ? "fill-white stroke-emerald-600" : "fill-[#040e06] stroke-amber-400"}
                        strokeWidth="2.5"
                      />
                      <title>{`${t.timestamp}: ${t.tokens.toLocaleString()} tokens`}</title>
                    </g>
                  );
                })}

                {/* Definitions */}
                <defs>
                  <linearGradient id="forestGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isLight ? "#10b981" : "#fbbf24"} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            )}
          </div>

          {/* Timestamps label row */}
          <div className={`flex justify-between px-4 text-[9px] font-mono font-black uppercase transition-colors ${
            isLight ? "text-slate-500" : "text-emerald-450"
          }`}>
            {tokenList.map((t, i) => (
              <span key={i}>{t.timestamp}</span>
            ))}
          </div>
        </div>

        {/* Storage classification visual bar meters */}
        <div className={`border p-5 rounded-2xl shadow-lg space-y-4 backdrop-blur-md transition-all duration-300 ${
          isLight 
            ? "bg-white border-[#cbdccf] text-slate-800" 
            : "bg-emerald-955/10 border-emerald-900/35"
        }`}>
          <div>
            <h4 className={`text-xs font-black uppercase tracking-widest transition-colors ${
              isLight ? "text-emerald-900" : "text-emerald-400"
            }`}>Category Index Distribution</h4>
            <p className={`text-[10px] mt-0.5 transition-colors ${
              isLight ? "text-slate-500 font-medium" : "text-emerald-350"
            }`}>Partition count of knowledge base domains</p>
          </div>

          <div className="space-y-4 pt-1">
            <div className="space-y-1.5 text-xs">
              <div className={`flex justify-between font-bold transition-colors ${isLight ? "text-slate-850" : "text-emerald-100"}`}>
                <span>Security Guidelines</span>
                <span className={`font-mono text-[10px] font-black ${isLight ? "text-emerald-800" : "text-[#5da471]"}`}>
                  2,300 pages (38%)
                </span>
              </div>
              <div className={`w-full border h-2.5 rounded-full overflow-hidden transition-colors ${
                isLight ? "bg-slate-100 border-slate-200" : "bg-[#040e06]/65 border-emerald-950"
              }`}>
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: "38%" }} />
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className={`flex justify-between font-bold transition-colors ${isLight ? "text-slate-850" : "text-emerald-100"}`}>
                <span>RAG & DB Engineering</span>
                <span className={`font-mono text-[10px] font-black ${isLight ? "text-emerald-800" : "text-[#5da471]"}`}>
                  1,500 pages (25%)
                </span>
              </div>
              <div className={`w-full border h-2.5 rounded-full overflow-hidden transition-colors ${
                isLight ? "bg-slate-100 border-slate-200" : "bg-[#040e06]/65 border-emerald-950"
              }`}>
                <div className="bg-amber-500 h-full rounded-full" style={{ width: "25%" }} />
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className={`flex justify-between font-bold transition-colors ${isLight ? "text-slate-855" : "text-emerald-100"}`}>
                <span>Infrastructure Resilience</span>
                <span className={`font-mono text-[10px] font-black ${isLight ? "text-emerald-800" : "text-[#5da471]"}`}>
                  1,200 pages (20%)
                </span>
              </div>
              <div className={`w-full border h-2.5 rounded-full overflow-hidden transition-colors ${
                isLight ? "bg-slate-100 border-slate-205" : "bg-[#040e06]/65 border-emerald-955"
              }`}>
                <div className="bg-[#10b981] h-full rounded-full" style={{ width: "20%" }} />
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className={`flex justify-between font-bold transition-colors ${isLight ? "text-slate-855" : "text-emerald-100"}`}>
                <span>Automation Orchestration</span>
                <span className={`font-mono text-[10px] font-black ${isLight ? "text-emerald-800" : "text-[#5da471]"}`}>
                  1,000 pages (17%)
                </span>
              </div>
              <div className={`w-full border h-2.5 rounded-full overflow-hidden transition-colors ${
                isLight ? "bg-slate-100 border-slate-205" : "bg-[#040e06]/65 border-emerald-955"
              }`}>
                <div className="bg-[#f59e0b] h-full rounded-full" style={{ width: "17%" }} />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Speed, safety and volume row cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {analyticsMetrics.map((met, i) => {
          const Icon = met.icon;
          return (
            <div 
              key={i} 
              className={`border rounded-2xl p-5 shadow-lg flex items-center gap-4 hover:border-emerald-600 transition-all duration-300 backdrop-blur-md ${
                isLight 
                  ? "bg-white border-[#cbdccf] text-slate-800 shadow-neutral-100" 
                  : "bg-emerald-950/20 border-emerald-900/35 text-white"
              }`}
            >
              <div className={`p-3 rounded-xl ${met.color}`}>
                <Icon className="w-5 h-5 shrink-0 animate-pulse-soft" />
              </div>
              <div className="flex-1 min-w-0">
                <span className={`text-[10px] font-black uppercase tracking-widest block font-display ${
                  isLight ? "text-emerald-850" : "text-emerald-400"
                }`}>
                  {met.title}
                </span>
                <span className={`text-xl font-bold tracking-tight block mt-1 font-display ${
                  isLight ? "text-emerald-950" : "text-amber-100 text-glow-gold"
                }`}>
                  {met.value}
                </span>
                <span className={`text-[10px] font-medium block mt-1 leading-normal ${
                  isLight ? "text-slate-550" : "text-emerald-350"
                }`}>
                  {met.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
