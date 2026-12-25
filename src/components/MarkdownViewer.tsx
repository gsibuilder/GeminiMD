import React, { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import {
  Copy,
  Check,
  Download,
  Eye,
  Code2,
  Columns2,
  BookmarkPlus,
  CornerDownLeft,
  FileCode,
  FlaskConical,
  Terminal,
} from "lucide-react";

interface MarkdownViewerProps {
  markdown: string;
  onChangeMarkdown: (val: string) => void;
  fileType: string;
  onSaveToLibrary: () => void;
  onRefine: (instruction: string) => void;
  isRefining: boolean;
  modelSource?: string;
  onOpenSandbox?: () => void;
}

const QUICK_REFINEMENTS = [
  "+ Anti-slop layout math",
  "+ Zero `any` TypeScript rules",
  "+ Backend-only API secrets",
  "+ Auto-run lint & test loop",
];

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({
  markdown,
  onChangeMarkdown,
  fileType,
  onSaveToLibrary,
  onRefine,
  isRefining,
  modelSource,
  onOpenSandbox,
}) => {
  const [viewMode, setViewMode] = useState<"preview" | "raw" | "split">("preview");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [refinementText, setRefinementText] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy", e);
    }
  };

  const handleDownload = () => {
    const isPython = fileType === "PYTHON_WALLET.py";
    const isJson = fileType === "STRUCTURED.json";
    const mimeType = isPython
      ? "text/x-python;charset=utf-8;"
      : isJson
      ? "application/json;charset=utf-8;"
      : "text/markdown;charset=utf-8;";

    let contentToSave = markdown;
    if (isJson) {
      const match = markdown.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (match) contentToSave = match[1].trim();
    } else if (isPython) {
      const match = markdown.match(/```(?:python|py)?\s*([\s\S]*?)```/i);
      if (match) contentToSave = match[1].trim();
    }

    const blob = new Blob([contentToSave], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = isPython
      ? "generated_script.py"
      : isJson
      ? "structured_spec.json"
      : fileType || "GEMINI.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSaveToLibrary();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinementText.trim() || isRefining) return;
    onRefine(refinementText.trim());
    setRefinementText("");
  };

  const linesArray = useMemo(() => (markdown ? markdown.split("\n") : [""]), [markdown]);
  const lineCount = linesArray.length;
  const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  const estimatedTokens = Math.round(markdown.length / 4);

  const renderMarkdownPreview = () => (
    <div className="p-5 sm:p-7 text-zinc-800 dark:text-zinc-200 selection:bg-amber-500/20">
      {markdown ? (
        <div className="markdown-body max-w-none">
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h1 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50 pb-2.5 border-b border-zinc-200 dark:border-zinc-800 tracking-tight mb-4">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 pb-1.5 border-b border-zinc-100 dark:border-zinc-800/80 tracking-tight mt-6 mb-2.5">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-200 tracking-tight mt-4 mb-1.5">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed mb-3">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc list-outside pl-5 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 space-y-1.5 mb-3">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal list-outside pl-5 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 space-y-1.5 mb-3">
                  {children}
                </ol>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-amber-500 bg-zinc-50 dark:bg-zinc-900/90 pl-3.5 py-2 pr-3 text-xs text-zinc-600 dark:text-zinc-400 my-3 rounded-r-md">
                  {children}
                </blockquote>
              ),
              code: ({ className, children, ...props }) => {
                const isInline = !className;
                if (isInline) {
                  return (
                    <code
                      className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-mono text-[11px] border border-zinc-200/80 dark:border-zinc-700/80"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                }
                return (
                  <pre className="p-3.5 rounded-lg bg-zinc-950 text-zinc-100 font-mono text-xs overflow-x-auto my-3 border border-zinc-800 leading-relaxed">
                    <code>{children}</code>
                  </pre>
                );
              },
              hr: () => <hr className="border-zinc-200 dark:border-zinc-800 my-5" />,
            }}
          >
            {markdown}
          </ReactMarkdown>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-72 text-center">
          <FileCode className="w-9 h-9 stroke-[1.25] text-zinc-300 dark:text-zinc-700 mb-2.5" />
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Empty Artifact Buffer
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-xs mt-1">
            Configure your objective in the left composer and press Generate to synthesize {fileType}.
          </p>
        </div>
      )}
    </div>
  );

  const renderSourceEditor = () => (
    <div className="flex min-h-full bg-zinc-50/40 dark:bg-zinc-950/80 font-mono text-xs">
      {/* Line Numbers Gutter */}
      <div
        aria-hidden="true"
        className="py-4 px-2.5 text-right select-none border-r border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/50 dark:bg-zinc-900/40 text-zinc-400 dark:text-zinc-600 leading-6 tabular-nums shrink-0 min-w-[2.75rem]"
      >
        {linesArray.map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      <textarea
        id="raw-markdown-editor"
        value={markdown}
        onChange={(e) => onChangeMarkdown(e.target.value)}
        spellCheck={false}
        placeholder="# Write or edit raw source..."
        className="w-full min-h-[480px] p-4 font-mono text-xs leading-6 text-zinc-900 dark:text-zinc-100 bg-transparent outline-none resize-none"
      />
    </div>
  );

  return (
    <section className="bg-white dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-col lg:h-[calc(100vh-132px)] overflow-hidden">
      {/* Editor Top Chrome */}
      <div className="h-11 px-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 flex items-center justify-between gap-2 shrink-0">
        {/* Left: View Modes & Buffer Telemetry */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center p-0.5 rounded-md bg-zinc-200/60 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <button
              id="view-tab-preview"
              type="button"
              onClick={() => setViewMode("preview")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${
                viewMode === "preview"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>

            <button
              id="view-tab-raw"
              type="button"
              onClick={() => setViewMode("raw")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${
                viewMode === "raw"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Source</span>
            </button>

            <button
              id="view-tab-split"
              type="button"
              onClick={() => setViewMode("split")}
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${
                viewMode === "split"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Split</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums truncate">
            <span>{lineCount}L</span>
            <span>•</span>
            <span>{words}W</span>
            <span>•</span>
            <span>~{estimatedTokens} tok</span>
            {modelSource && (
              <>
                <span>•</span>
                <span className="text-zinc-500 dark:text-zinc-400">{modelSource}</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Buffer Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenSandbox && (
            <button
              id="open-sandbox-from-viewer-btn"
              type="button"
              onClick={onOpenSandbox}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-md hover:bg-amber-500/20 transition-colors"
              title="Validate & simulate this artifact in Sandbox"
            >
              <FlaskConical className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Test in Sandbox</span>
            </button>
          )}

          <button
            id="save-library-btn"
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 h-7 px-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors"
            title="Save snapshot to library"
          >
            {saved ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden sm:inline">Save</span>
              </>
            )}
          </button>

          <button
            id="copy-markdown-btn"
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 h-7 px-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          <button
            id="download-file-btn"
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 rounded-md hover:bg-zinc-800 dark:hover:bg-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Main Editor / Preview Viewport */}
      <div className="flex-1 overflow-y-auto min-h-[420px]">
        {viewMode === "preview" && renderMarkdownPreview()}
        {viewMode === "raw" && renderSourceEditor()}
        {viewMode === "split" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 min-h-full divide-y xl:divide-y-0 xl:divide-x divide-zinc-200 dark:divide-zinc-800">
            <div className="overflow-y-auto">{renderSourceEditor()}</div>
            <div className="overflow-y-auto">{renderMarkdownPreview()}</div>
          </div>
        )}
      </div>

      {/* Pinned Command Refinement Console */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/90 shrink-0 space-y-2">
        <form onSubmit={handleRefineSubmit} className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <Terminal className="w-3.5 h-3.5 text-amber-500 absolute left-3 pointer-events-none" />
            <input
              id="refine-instruction-input"
              type="text"
              value={refinementText}
              onChange={(e) => setRefinementText(e.target.value)}
              placeholder="Patch or refine active document (e.g. 'Add strict error boundary rules')..."
              className="w-full h-8 text-xs pl-8 pr-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-400 outline-none transition-colors placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
          </div>
          <button
            id="submit-refine-btn"
            type="submit"
            disabled={!refinementText.trim() || isRefining}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shrink-0"
          >
            {isRefining ? (
              <div className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
            ) : (
              <>
                <span>Patch</span>
                <CornerDownLeft className="w-3 h-3 opacity-60" />
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_REFINEMENTS.map((prompt, i) => (
            <button
              key={i}
              type="button"
              disabled={isRefining}
              onClick={() => onRefine(prompt)}
              className="text-[11px] font-mono px-2 py-0.5 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
