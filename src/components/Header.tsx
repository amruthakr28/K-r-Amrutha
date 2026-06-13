import React from "react";
import { 
  Building2, 
  Files, 
  BarChart3, 
  FileSpreadsheet, 
  Sparkles, 
  Compass,
  Cpu,
  Layers,
  Sun,
  Moon
} from "lucide-react";
import { Theme } from "../types";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  geminiOnline: boolean;
  totalTokens: number;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export default function Header({ activeTab, setActiveTab, geminiOnline, totalTokens, theme, setTheme }: HeaderProps) {
  const isLight = theme === "research-light";

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Compass },
    { id: "crud", label: "CRUD Management", icon: Layers },
    { id: "documents", label: "Documents", icon: Files },
    { id: "reports", label: "Reports", icon: FileSpreadsheet },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "images", label: "Images", icon: Sparkles }
  ];

  return (
    <header className={`sticky top-0 z-40 w-full border-b transition-all duration-300 px-6 py-3 shadow-md ${
      isLight 
        ? "border-[#bad3c1]/70 bg-[#ffffff]/90 backdrop-blur-xl" 
        : "border-emerald-900/30 bg-emerald-950/85 backdrop-blur-xl"
    }`}>
      <div className="flex items-center justify-between">
        {/* Logo / Branding */}
        <div 
          onClick={() => setActiveTab("dashboard")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-800 text-emerald-50 font-display text-xl font-black shadow-md shadow-emerald-950/45 transition-all group-hover:scale-105 group-hover:rotate-3 ring-1 ring-white/10">
            A
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-display text-xl font-extrabold tracking-tight transition-colors duration-300 ${
                isLight ? "text-emerald-950" : "text-emerald-50 text-glow-gold"
              }`}>
                OpenWorld AI
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-mono font-bold border transition-colors ${
                isLight 
                  ? "bg-emerald-50 text-[#134224] border-[#bad3c1]" 
                  : "bg-emerald-900/65 text-amber-200/90 border-emerald-800/40"
              }`}>
                TROPICS v2.5
              </span>
            </div>
            <p className={`text-[9px] font-sans font-semibold tracking-wider uppercase transition-colors duration-300 ${
              isLight ? "text-emerald-800" : "text-emerald-300/70"
            }`}>Lush Leaf Dynamic Memory Cluster</p>
          </div>
        </div>

        {/* Top Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                  isActive 
                    ? isLight
                      ? "bg-emerald-850 text-white shadow-md shadow-emerald-900/10"
                      : "bg-gradient-to-r from-emerald-800 to-emerald-900 text-white shadow-md shadow-emerald-950/30 ring-1 ring-emerald-700/50" 
                    : isLight
                      ? "text-[#1d3d26] hover:bg-[#edf4ef] hover:text-[#0b2615]"
                      : "text-emerald-200/80 hover:bg-emerald-900/40 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 transition-colors ${
                  isActive 
                    ? isLight ? "text-amber-100 animate-pulse-soft" : "text-amber-300 animate-pulse-soft" 
                    : isLight ? "text-emerald-700" : "text-emerald-400"
                }`} />
                <span className="font-sans leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right API Status Indicator & Theme Switcher */}
        <div className="flex items-center gap-4">
          {/* Custom Theme Switcher Button */}
          <button
            onClick={() => setTheme(isLight ? "forest-deep" : "research-light")}
            title={isLight ? "Switch to Forest Deep Dark Mode" : "Switch to Reading Research Light Mode"}
            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-full border transition-all duration-300 cursor-pointer shadow-xs active:scale-95 ${
              isLight 
                ? "bg-amber-50 border-[#bad3c1] hover:bg-amber-100 text-[#123e21]" 
                : "bg-emerald-950/60 border-emerald-800/40 hover:bg-emerald-900/40 text-amber-200"
            }`}
          >
            {isLight ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Research Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#a1fec5]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Forest Deep</span>
              </>
            )}
          </button>

          <div className="hidden sm:flex flex-col items-end">
            <span className={`text-[10px] font-mono font-bold tracking-wider uppercase transition-colors ${
              isLight ? "text-emerald-800" : "text-emerald-400"
            }`}>Canopy Capacity</span>
            <span className={`text-xs font-mono font-bold transition-colors ${
              isLight ? "text-emerald-950" : "text-amber-300"
            }`}>
              {totalTokens.toLocaleString()} tokens
            </span>
          </div>

          <div className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 transition-all shadow-inner ${
            isLight 
              ? "border-[#bad3c1]/80 bg-[#ecf4f0]" 
              : "border-emerald-800/60 bg-emerald-900/35"
          }`}>
            <Cpu className={`w-3.5 h-3.5 transition-colors ${isLight ? "text-emerald-700" : "text-emerald-400"}`} />
            <div className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${
                geminiOnline 
                  ? isLight ? "bg-emerald-600 animate-pulse" : "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" 
                  : "bg-amber-400"
              }`} />
              <span className={`text-[11px] font-mono font-bold transition-colors ${isLight ? "text-emerald-950" : "text-emerald-100"}`}>
                {geminiOnline ? "Gemini Active" : "Failover Engine Standby"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
