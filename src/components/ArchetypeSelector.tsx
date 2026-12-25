import React, { useState } from "react";
import {
  Zap,
  Sparkles,
  Palette,
  ShieldCheck,
  Terminal,
  Cpu,
  FileSearch,
  Code,
  Check,
} from "lucide-react";
import { ARCHETYPES } from "../data/presets";
import { ArchetypePreset } from "../types";

interface ArchetypeSelectorProps {
  selectedId: string;
  onSelect: (preset: ArchetypePreset) => void;
}

export const ArchetypeSelector: React.FC<ArchetypeSelectorProps> = ({
  selectedId,
  onSelect,
}) => {
  const [filter, setFilter] = useState<"all" | "agent" | "parsing">("all");

  const getIcon = (iconName: string, active: boolean) => {
    const cls = `w-3.5 h-3.5 ${
      active
        ? "text-amber-500 dark:text-amber-400"
        : "text-zinc-500 dark:text-zinc-400"
    }`;
    switch (iconName) {
      case "Zap":
        return <Zap className={cls} />;
      case "Sparkles":
        return <Sparkles className={cls} />;
      case "Palette":
        return <Palette className={cls} />;
      case "ShieldCheck":
        return <ShieldCheck className={cls} />;
      case "Terminal":
        return <Terminal className={cls} />;
      case "Cpu":
        return <Cpu className={cls} />;
      case "FileSearch":
        return <FileSearch className={cls} />;
      default:
        return <Code className={cls} />;
    }
  };

  const filteredArchetypes = ARCHETYPES.filter((a) => {
    if (filter === "all") return true;
    return a.category === filter;
  });

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Engineering Persona
        </span>

        <div className="flex items-center p-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          {(
            [
              { id: "all", label: "All" },
              { id: "agent", label: "Agents" },
              { id: "parsing", label: "Parsers" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2 py-0.5 text-[11px] rounded transition-colors ${
                filter === tab.id
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-1.5">
        {filteredArchetypes.map((arch) => {
          const isSelected = selectedId === arch.id;
          return (
            <button
              key={arch.id}
              id={`archetype-card-${arch.id}`}
              type="button"
              onClick={() => onSelect(arch)}
              className={`group text-left px-3 py-2.5 rounded-lg border transition-all flex items-start justify-between gap-2.5 ${
                isSelected
                  ? "border-zinc-900 dark:border-zinc-200 bg-zinc-50 dark:bg-zinc-800/80"
                  : "border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/40 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/60 dark:hover:bg-zinc-900"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                    isSelected
                      ? "bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-700"
                      : "bg-zinc-100 dark:bg-zinc-900 border-transparent"
                  }`}
                >
                  {getIcon(arch.icon, isSelected)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {arch.name}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                    {arch.tagline}
                  </div>
                </div>
              </div>

              <div
                className={`mt-1 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                  isSelected
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950"
                    : "border border-zinc-300 dark:border-zinc-700 opacity-0 group-hover:opacity-100"
                }`}
              >
                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
