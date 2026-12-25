import React from "react";
import {
  Terminal,
  FlaskConical,
  FolderArchive,
  FilePlus2,
  Sun,
  Moon,
  FileText,
  FileCode2,
  Braces,
  Cpu,
} from "lucide-react";
import { SupportedFileType } from "../types";

interface HeaderProps {
  activeView: "generator" | "sandbox";
  setActiveView: (view: "generator" | "sandbox") => void;
  fileType: SupportedFileType;
  setFileType: (type: SupportedFileType) => void;
  archetypeName: string;
  hasKey: boolean | null;
  savedCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenHistory: () => void;
  onNew: () => void;
}

const FILE_TABS: Array<{
  type: SupportedFileType;
  label: string;
  badge: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { type: "GEMINI.md", label: "GEMINI.md", badge: "MD", icon: FileText },
  { type: "AGENTS.md", label: "AGENTS.md", badge: "MD", icon: Cpu },
  { type: "PYTHON_WALLET.py", label: "parser_script.py", badge: "PY", icon: FileCode2 },
  { type: "STRUCTURED.json", label: "agent_spec.json", badge: "JSON", icon: Braces },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  setActiveView,
  fileType,
  setFileType,
  archetypeName,
  hasKey,
  savedCount,
  isDark,
  onToggleTheme,
  onOpenHistory,
  onNew,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/90 select-none">
      {/* Primary Workbench Chrome */}
      <div className="h-13 px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Brand & Runtime Telemetry */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center font-mono text-xs font-bold tracking-tighter shrink-0">
              G/
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight truncate">
                GEMINI.md
              </span>
              <span className="hidden md:inline-block text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                /
              </span>
              <span className="hidden md:inline-block text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
                Workbench
              </span>
            </div>
          </div>

          {/* Engine Status Pill */}
          <div
            className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-mono text-zinc-600 dark:text-zinc-400"
            title={
              hasKey
                ? "Connected to live Gemini API"
                : "Running built-in deterministic synthesis engine"
            }
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                hasKey ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <span>{hasKey ? "gemini-live" : "local-engine"}</span>
          </div>
        </div>

        {/* Center: Mode Switcher (Workbench vs Sandbox) */}
        <div className="flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
          <button
            id="view-mode-generator-btn"
            type="button"
            onClick={() => setActiveView("generator")}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-md transition-all ${
              activeView === "generator"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 font-medium"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Workbench</span>
          </button>

          <button
            id="view-mode-sandbox-btn"
            type="button"
            onClick={() => setActiveView("sandbox")}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-md transition-all ${
              activeView === "sandbox"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 font-medium"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 text-amber-500" />
            <span>Sandbox</span>
          </button>
        </div>

        {/* Right: Actions & Theme Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            id="open-history-btn"
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors"
            title="Saved Instruction Library"
          >
            <FolderArchive className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span className="hidden sm:inline">Library</span>
            <span className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px] font-semibold tabular-nums">
              {savedCount}
            </span>
          </button>

          <button
            id="new-spec-btn"
            type="button"
            onClick={onNew}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors"
            title="Initialize blank file"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span className="hidden sm:inline">New</span>
          </button>

          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Secondary IDE Artifact File Tab Bar */}
      <div className="h-9 px-3 sm:px-5 bg-zinc-50/90 dark:bg-zinc-900/60 border-t border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center h-full gap-1 shrink-0">
          {FILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = fileType === tab.type;
            return (
              <button
                key={tab.type}
                id={`file-type-btn-${tab.type.toLowerCase().replace(/[^a-z0-9]/g, "")}`}
                type="button"
                onClick={() => setFileType(tab.type)}
                className={`relative h-full px-3 inline-flex items-center gap-2 text-xs font-mono transition-colors ${
                  active
                    ? "text-zinc-900 dark:text-zinc-100 font-semibold bg-white dark:bg-zinc-950 border-x border-zinc-200/80 dark:border-zinc-800"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active
                      ? "text-amber-500"
                      : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 bg-zinc-900 dark:bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-zinc-400 dark:text-zinc-500 shrink-0">
          <span>
            profile: <strong className="text-zinc-700 dark:text-zinc-300 font-medium">{archetypeName}</strong>
          </span>
          <span>•</span>
          <span>Ctrl+Enter to synthesize</span>
        </div>
      </div>
    </header>
  );
};
