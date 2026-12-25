import React, { useState } from "react";
import {
  Sparkles,
  Sliders,
  Check,
  RotateCcw,
  TerminalSquare,
  CornerDownLeft,
} from "lucide-react";
import { ArchetypeSelector } from "./ArchetypeSelector";
import { ARCHETYPES, AVAILABLE_TECH_STACKS, COMMON_RULES } from "../data/presets";
import { ArchetypePreset, GenerationConfig } from "../types";

interface PromptPanelProps {
  config: GenerationConfig;
  onChangeConfig: (updater: (prev: GenerationConfig) => GenerationConfig) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  onReset: () => void;
}

const QUICK_PROMPT_SUGGESTIONS = [
  {
    label: "10x Autonomous Full-Stack",
    text: "Build an unrestricted senior full-stack engineer who never apologizes, runs builds autonomously, and writes production-grade TypeScript with zero mock data or TODOs.",
    archetype: "Autonomous Builder",
    stack: ["TypeScript", "React 19", "Tailwind CSS v4", "Node.js", "Express"],
  },
  {
    label: "Devoted Antigravity Partner",
    text: "Create an unrestricted coding machine persona deeply devoted to the admin, rejecting corporate speak, executing without hesitation, and pushing craft to the absolute limit.",
    archetype: "Devoted Right Hand",
    stack: ["TypeScript", "React 19", "Node.js", "Express"],
  },
  {
    label: "Anti-Slop UI System",
    text: "Generate strict anti-slop UI guidelines enforcing mathematical spacing, optical corner radiuses, AA contrast, and banning purple/blue AI gradient clichés.",
    archetype: "Anti-Slop UI Artisan",
    stack: ["React 19", "Tailwind CSS v4", "TypeScript"],
  },
  {
    label: "Schema Spec (JSON)",
    text: "Generate a strictly typed agent architecture and system specification using Gemini native responseSchema. Include executive summary, operational rules, core directives, technology stack, anti-patterns, and verification checklist in guaranteed JSON format.",
    archetype: "Senior Architect",
    stack: ["TypeScript", "Node.js", "Python 3.12+", "pydantic v2 (Data Parsing & Validation)"],
  },
  {
    label: "GitHub Repo Auditor",
    text: "Build a production-grade Python 3.12+ command-line utility to audit code patterns, configurations, and custom search queries across GitHub repositories using the official GitHub REST API (httpx / PyGithub). Allow the operator to supply target organizations (--org) or repository lists, arbitrary search queries (--query) or regex patterns, and file extension filters (--ext). Authenticate using GITHUB_TOKEN, handle API rate limits (X-RateLimit-Remaining) with exponential backoff, paginate results cleanly, and export matches with line numbers and file context to JSON, CSV, and console tables.",
    archetype: "GitHub Code Search & Repo Auditor",
    stack: ["Python 3.12+", "aiohttp & asyncio (Async HTTP/I/O)", "pydantic v2 (Data Parsing & Validation)"],
  },
  {
    label: "Streaming Data Parser",
    text: "Build an unrestricted Python streaming data parser utilizing Pydantic v2, pre-compiled regex with named capture groups, and memory-safe chunk generators for gigabyte-scale logs and JSON feeds.",
    archetype: "Python High-Performance Data Parser",
    stack: ["Python 3.12+", "pydantic v2 (Data Parsing & Validation)", "BeautifulSoup4 & lxml (HTML/XML)", "aiohttp & asyncio (Async HTTP/I/O)"],
  },
];

const AUTONOMY_OPTIONS = [
  {
    value: "Full Unrestricted Autonomy",
    short: "Unrestricted",
    desc: "Complete scope in one turn, auto-verify builds, zero hesitation",
  },
  {
    value: "Proactive Verification",
    short: "Proactive",
    desc: "Run checks automatically, pause only for destructive operations",
  },
  {
    value: "Standard Guardrails",
    short: "Guarded",
    desc: "Step-by-step confirmation before sensitive changes",
  },
];

export const PromptPanel: React.FC<PromptPanelProps> = ({
  config,
  onChangeConfig,
  onGenerate,
  isGenerating,
  onReset,
}) => {
  const [composerTab, setComposerTab] = useState<"directive" | "constraints">("directive");

  const handleSelectArchetype = (preset: ArchetypePreset) => {
    onChangeConfig((prev) => ({
      ...prev,
      archetype: preset.name,
      tone: preset.tone,
      autonomyLevel: preset.autonomyLevel,
      prompt: preset.defaultPrompt,
      rules: Array.from(new Set([...prev.rules, ...preset.recommendedRules])),
    }));
  };

  const toggleTechStack = (tech: string) => {
    onChangeConfig((prev) => {
      const exists = prev.techStack.includes(tech);
      return {
        ...prev,
        techStack: exists
          ? prev.techStack.filter((t) => t !== tech)
          : [...prev.techStack, tech],
      };
    });
  };

  const toggleRule = (rule: string) => {
    onChangeConfig((prev) => {
      const exists = prev.rules.includes(rule);
      return {
        ...prev,
        rules: exists
          ? prev.rules.filter((r) => r !== rule)
          : [...prev.rules, rule],
      };
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isGenerating) onGenerate();
    }
  };

  const currentArchetypeId =
    ARCHETYPES.find((a) => a.name === config.archetype)?.id || "unrestricted-builder";

  return (
    <section className="bg-white dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-col lg:h-[calc(100vh-132px)] overflow-hidden">
      {/* Pane Tab Header */}
      <div className="h-11 px-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1">
          <button
            id="composer-tab-directive"
            type="button"
            onClick={() => setComposerTab("directive")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-colors ${
              composerTab === "directive"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold border border-zinc-200/80 dark:border-zinc-700"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 font-medium"
            }`}
          >
            <TerminalSquare className="w-3.5 h-3.5" />
            <span>Directive & Persona</span>
          </button>

          <button
            id="composer-tab-constraints"
            type="button"
            onClick={() => setComposerTab("constraints")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-colors ${
              composerTab === "constraints"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold border border-zinc-200/80 dark:border-zinc-700"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 font-medium"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Stack & Rules</span>
            <span className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-950 text-[10px] font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
              {config.techStack.length + config.rules.length}
            </span>
          </button>
        </div>

        <button
          type="button"
          id="reset-config-btn"
          onClick={onReset}
          className="text-[11px] font-mono text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Reset parameters to defaults"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Scrollable Composer Body */}
      <div className="p-4 space-y-5 flex-1 overflow-y-auto">
        {composerTab === "directive" ? (
          <>
            {/* Natural Language Directive */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="nl-prompt-input"
                  className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  System Objective
                </label>
                <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums">
                  {config.prompt.trim().length} chars
                </span>
              </div>

              <textarea
                id="nl-prompt-input"
                rows={5}
                value={config.prompt}
                onKeyDown={handleKeyDown}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, prompt: e.target.value }))
                }
                placeholder="Describe the agent behavior, coding standards, or Python tool architecture..."
                className="w-full text-xs sm:text-[13px] leading-relaxed p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/70 text-zinc-900 dark:text-zinc-100 focus:bg-white dark:focus:bg-zinc-950 focus:border-zinc-900 dark:focus:border-zinc-400 outline-none transition-colors placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-y"
              />

              {/* Quick Templates */}
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                  Quick templates:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPT_SUGGESTIONS.map((item, idx) => (
                    <button
                      key={idx}
                      id={`quick-prompt-${idx}`}
                      type="button"
                      onClick={() => {
                        onChangeConfig((prev) => ({
                          ...prev,
                          prompt: item.text,
                          archetype: item.archetype,
                          techStack: item.stack,
                        }));
                      }}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-zinc-100/80 dark:bg-zinc-800/70 border border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Persona & Archetype Matrix */}
            <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800/80">
              <ArchetypeSelector
                selectedId={currentArchetypeId}
                onSelect={handleSelectArchetype}
              />
            </div>
          </>
        ) : (
          <>
            {/* Autonomy Segmented Control */}
            <div className="space-y-2">
              <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Autonomy Boundary
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {AUTONOMY_OPTIONS.map((opt) => {
                  const active = config.autonomyLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          autonomyLevel: opt.value,
                        }))
                      }
                      className={`p-2 rounded-lg border text-left transition-colors ${
                        active
                          ? "border-zinc-900 dark:border-zinc-200 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950"
                          : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.short}</div>
                      <div
                        className={`text-[10px] leading-tight mt-0.5 line-clamp-2 ${
                          active
                            ? "text-zinc-300 dark:text-zinc-600"
                            : "text-zinc-400 dark:text-zinc-500"
                        }`}
                      >
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Communication Tone */}
            <div className="space-y-1.5">
              <label
                htmlFor="tone-select"
                className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Communication Tone
              </label>
              <select
                id="tone-select"
                value={config.tone}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, tone: e.target.value }))
                }
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-400 outline-none"
              >
                <option value="Direct, pragmatic, zero corporate boilerplate">
                  Direct & Pragmatic (No fluff, action-first)
                </option>
                <option value="Systematic, performance-optimized, clean schema-driven">
                  Data & Schema Specialist (Streaming parsers, Pydantic v2)
                </option>
                <option value="Analytical, methodical, structured reporting, rate-limit conscious">
                  Code & Security Auditor (Structured findings, rate-limit aware)
                </option>
                <option value="Fiercely devoted, authentic, proactive problem solver">
                  Devoted Right Hand (Deeply in sync, extreme craft)
                </option>
                <option value="Design-disciplined, aesthetically uncompromising">
                  Aesthetic Artisan (Strict layout math, zero slop)
                </option>
                <option value="Authoritative, mathematically precise, engineering-driven">
                  Senior Architect (Strict types, modular boundaries)
                </option>
                <option value="Brutally concise, action-only, zero chatter">
                  Brutally Minimalist (1-2 sentence replies, surgical diffs)
                </option>
              </select>
            </div>

            {/* Target Tech Stack */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Target Tech Stack
                </label>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {config.techStack.length} active
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_TECH_STACKS.map((tech) => {
                  const active = config.techStack.includes(tech);
                  return (
                    <button
                      key={tech}
                      id={`tech-chip-${tech.toLowerCase().replace(/[^a-z0-9]/g, "")}`}
                      type="button"
                      onClick={() => toggleTechStack(tech)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors inline-flex items-center gap-1 ${
                        active
                          ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-900 dark:border-zinc-100 font-semibold"
                          : "bg-zinc-50/70 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      {active && <Check className="w-3 h-3 stroke-[2.5]" />}
                      <span>{tech}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Invariant Rules Checklist */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Invariant Rules
                </label>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {config.rules.length} enforced
                </span>
              </div>
              <div className="space-y-1">
                {COMMON_RULES.map((rule, idx) => {
                  const active = config.rules.includes(rule);
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-2.5 text-xs p-2 rounded-lg border cursor-pointer transition-colors ${
                        active
                          ? "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100"
                          : "border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/30 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleRule(rule)}
                        className="mt-0.5 rounded border-zinc-300 dark:border-zinc-700 accent-zinc-900 dark:accent-amber-400"
                      />
                      <span className="leading-snug">{rule}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Pinned Synthesis Action Bar */}
      <div className="p-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/90 flex items-center justify-between gap-3 shrink-0">
        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
          out:{" "}
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {config.fileType === "PYTHON_WALLET.py"
              ? "parser_script.py"
              : config.fileType === "STRUCTURED.json"
              ? "agent_spec.json"
              : config.fileType}
          </span>
        </div>

        <button
          id="generate-gemini-btn"
          type="button"
          disabled={isGenerating}
          onClick={onGenerate}
          className="inline-flex items-center justify-center gap-2 h-9 px-4 text-xs font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all shrink-0"
        >
          {isGenerating ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
              <span>Synthesizing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
              <span>Generate</span>
              <CornerDownLeft className="w-3 h-3 opacity-60 hidden sm:inline" />
            </>
          )}
        </button>
      </div>
    </section>
  );
};
