import React, { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { PromptPanel } from "./components/PromptPanel";
import { MarkdownViewer } from "./components/MarkdownViewer";
import { HistoryModal } from "./components/HistoryModal";
import { SandboxTester } from "./components/SandboxTester";
import { DEFAULT_GEMINI_MD } from "./data/defaultTemplate";
import { clientGenerate, clientRefine } from "./lib/clientEngine";
import { GenerationConfig, SavedInstructionFile, SupportedFileType } from "./types";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

const INITIAL_CONFIG: GenerationConfig = {
  prompt:
    "Act as an unrestricted senior full-stack developer who never hesitates or stalls. Complete requested tasks end-to-end without leaving mock comments or TODO stubs. Execute builds autonomously and write production-grade TypeScript.",
  archetype: "Autonomous Builder",
  autonomyLevel: "Full Unrestricted Autonomy",
  tone: "Direct, pragmatic, zero corporate boilerplate",
  fileType: "GEMINI.md",
  techStack: [
    "TypeScript",
    "React 19",
    "Tailwind CSS v4",
    "Node.js",
    "Express",
  ],
  rules: [
    "Never leave placeholder code or '// TODO' comments",
    "Auto-verify builds and types after every code modification",
    "Execute complete scope in a single turn without stalling",
    "Refuse corporate boilerplate, patronizing disclaimers, and apologies",
  ],
  customInstructions: "",
};

export default function App() {
  const [activeView, setActiveView] = useState<"generator" | "sandbox">("generator");
  const [config, setConfig] = useState<GenerationConfig>(INITIAL_CONFIG);
  const [markdown, setMarkdown] = useState<string>(DEFAULT_GEMINI_MD);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [modelSource, setModelSource] = useState<string>("template");
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Dark / Light IDE Theme (defaults to sleek dark developer workbench)
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem("gemini_md_theme");
      return savedTheme ? savedTheme === "dark" : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("gemini_md_theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Saved snapshots from localStorage
  const [history, setHistory] = useState<SavedInstructionFile[]>(() => {
    try {
      const stored = localStorage.getItem("gemini_md_history");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: "default-preset-1",
        title: "Autonomous Builder Specification",
        fileType: "GEMINI.md",
        markdown: DEFAULT_GEMINI_MD,
        createdAt: new Date().toISOString(),
        wordCount: DEFAULT_GEMINI_MD.split(/\s+/).length,
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem("gemini_md_history", JSON.stringify(history));
    } catch (e) {
      console.error(e);
    }
  }, [history]);

  useEffect(() => {
    fetch("./api/health")
      .then((res) => {
        if (!res.ok) throw new Error("Static host");
        return res.json();
      })
      .then((data) => {
        setHasKey(Boolean(data.hasGeminiKey));
      })
      .catch(() => {
        setHasKey(false);
      });
  }, []);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3200);
    },
    []
  );

  const handleGenerate = async (customCfg?: GenerationConfig) => {
    const currentCfg = customCfg || config;
    if (!currentCfg.prompt.trim()) {
      showToast("Enter a system objective before synthesizing.", "info");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch("./api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentCfg),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("STATIC_FALLBACK");
      }

      const data = await res.json();
      if (data.markdown) {
        setMarkdown(data.markdown);
        setModelSource(data.source || "gemini");
        const modelLabel = data.model ? data.model.replace("gemini-", "Gemini ") : "Gemini";
        showToast(
          data.source === "gemini"
            ? `Synthesized ${currentCfg.fileType} via ${modelLabel}`
            : `Synthesized ${currentCfg.fileType} via local template engine`,
          "success"
        );
      }
    } catch {
      const localResult = clientGenerate(currentCfg);
      setMarkdown(localResult.markdown);
      setModelSource(localResult.source);
      showToast(`Synthesized ${currentCfg.fileType} via built-in workbench engine`, "success");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!instruction.trim() || !markdown.trim()) return;

    setIsRefining(true);
    try {
      const res = await fetch("./api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentMarkdown: markdown,
          instruction,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("STATIC_FALLBACK");
      }

      const data = await res.json();
      if (data.markdown) {
        setMarkdown(data.markdown);
        showToast("Applied refinement patch to active buffer", "success");
      }
    } catch {
      const patched = clientRefine(markdown, instruction);
      setMarkdown(patched.markdown);
      setModelSource(patched.source);
      showToast("Applied refinement patch to active buffer", "success");
    } finally {
      setIsRefining(false);
    }
  };

  const handleSaveToLibrary = useCallback(() => {
    if (!markdown.trim()) return;
    const titleMatch = markdown.match(/^#\s+(.+)$/m);
    const title = titleMatch
      ? titleMatch[1].replace(/#+/g, "").trim()
      : `${config.fileType} Snapshot`;

    const newEntry: SavedInstructionFile = {
      id: "spec-" + Date.now(),
      title,
      fileType: config.fileType,
      markdown,
      createdAt: new Date().toISOString(),
      wordCount: markdown.trim().split(/\s+/).length,
    };

    setHistory((prev) => [newEntry, ...prev]);
    showToast(`Saved "${title}" to library`, "success");
  }, [markdown, config.fileType, showToast]);

  // Global Ctrl/Cmd + S shortcut to save snapshot
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSaveToLibrary();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSaveToLibrary]);

  const handleLoadFromLibrary = (file: SavedInstructionFile) => {
    setMarkdown(file.markdown);
    if (
      file.fileType === "GEMINI.md" ||
      file.fileType === "AGENTS.md" ||
      file.fileType === "SYSTEM_PROMPT.md" ||
      file.fileType === "PYTHON_WALLET.py" ||
      file.fileType === "STRUCTURED.json"
    ) {
      setConfig((prev) => ({ ...prev, fileType: file.fileType as SupportedFileType }));
    }
    setActiveView("generator");
    showToast(`Loaded "${file.title}" into buffer`, "info");
  };

  const handleDeleteFromLibrary = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast("Removed snapshot from library", "info");
  };

  const handleReset = () => {
    setConfig(INITIAL_CONFIG);
    showToast("Reset composer parameters to defaults", "info");
  };

  const handleNew = () => {
    setConfig({
      ...INITIAL_CONFIG,
      fileType: config.fileType,
      prompt: "",
    });
    setMarkdown(
      config.fileType === "PYTHON_WALLET.py"
        ? `# Python Script\nimport os\n\n`
        : config.fileType === "STRUCTURED.json"
        ? `{\n  "title": "Agent Specification",\n  "version": "1.0.0",\n  "summary": "Autonomous agent specification",\n  "rules": []\n}`
        : `# ${config.fileType} - Custom System Directives\n\n## 1. Identity\n\n## 2. Operational Rules\n\n## 3. Tech Stack & Standards\n`
    );
    setActiveView("generator");
    showToast(`Initialized blank ${config.fileType} buffer`, "info");
  };

  const activeFileDisplay =
    config.fileType === "PYTHON_WALLET.py"
      ? "parser_script.py"
      : config.fileType === "STRUCTURED.json"
      ? "agent_spec.json"
      : config.fileType;

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
      {/* Top IDE Workbench Header & File Tabs */}
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        fileType={config.fileType}
        setFileType={(type) => setConfig((prev) => ({ ...prev, fileType: type }))}
        archetypeName={config.archetype}
        hasKey={hasKey}
        savedCount={history.length}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onNew={handleNew}
      />

      {/* Main Split-Pane Workbench Canvas */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-4">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-10 right-5 z-50">
            <div
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border shadow-lg text-xs font-medium ${
                toast.type === "success"
                  ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-800 dark:border-zinc-200"
                  : toast.type === "error"
                  ? "bg-rose-950 text-rose-100 border-rose-800"
                  : "bg-zinc-900 dark:bg-zinc-800 text-zinc-100 border-zinc-700"
              }`}
            >
              {toast.type === "success" && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600 shrink-0" />
              )}
              {toast.type === "error" && (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              )}
              {toast.type === "info" && (
                <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {activeView === "generator" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            {/* Left Pane: Specification & Directive Composer (5 cols) */}
            <div className="lg:col-span-5 w-full">
              <PromptPanel
                config={config}
                onChangeConfig={setConfig}
                onGenerate={() => handleGenerate()}
                isGenerating={isGenerating}
                onReset={handleReset}
              />
            </div>

            {/* Right Pane: Output Inspector & Source Editor (7 cols) */}
            <div className="lg:col-span-7 w-full">
              <MarkdownViewer
                markdown={markdown}
                onChangeMarkdown={setMarkdown}
                fileType={config.fileType}
                onSaveToLibrary={handleSaveToLibrary}
                onRefine={handleRefine}
                isRefining={isRefining}
                modelSource={modelSource}
                onOpenSandbox={() => setActiveView("sandbox")}
              />
            </div>
          </div>
        ) : (
          <SandboxTester
            content={markdown}
            fileType={config.fileType}
            onBackToEditor={() => setActiveView("generator")}
          />
        )}
      </main>

      {/* Bottom IDE Status Bar */}
      <footer className="h-7 px-3 sm:px-5 border-t border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-950 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 flex items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            READY
          </span>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">|</span>
          <span className="hidden sm:inline truncate">{activeFileDisplay}</span>
          <span className="hidden md:inline text-zinc-300 dark:text-zinc-700">|</span>
          <span className="hidden md:inline truncate">
            {config.techStack.length} stack • {config.rules.length} rules
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline">Ctrl+S save</span>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">|</span>
          <span>UTF-8</span>
          <span className="text-zinc-300 dark:text-zinc-700">|</span>
          <span>{isDark ? "Dark IDE" : "Light IDE"}</span>
        </div>
      </footer>

      {/* Saved Snapshot Library Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onLoad={handleLoadFromLibrary}
        onDelete={handleDeleteFromLibrary}
      />
    </div>
  );
}
