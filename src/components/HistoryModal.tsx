import React, { useState, useMemo } from "react";
import {
  X,
  Trash2,
  ArrowUpRight,
  Copy,
  Check,
  Download,
  FileText,
  Search,
} from "lucide-react";
import { SavedInstructionFile } from "../types";

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: SavedInstructionFile[];
  onLoad: (file: SavedInstructionFile) => void;
  onDelete: (id: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onLoad,
  onDelete,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.fileType.toLowerCase().includes(q) ||
        item.markdown.toLowerCase().includes(q)
    );
  }, [history, query]);

  if (!isOpen) return null;

  const handleCopy = async (item: SavedInstructionFile) => {
    try {
      await navigator.clipboard.writeText(item.markdown);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownload = (item: SavedInstructionFile) => {
    const blob = new Blob([item.markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = item.fileType || "GEMINI.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-2xl w-full max-h-[82vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Artifact Snapshot Library
              </h3>
              <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {history.length} saved snapshot{history.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <button
            id="close-history-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Filter Bar */}
        {history.length > 0 && (
          <div className="px-4 py-2.5 border-b border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-zinc-950/50">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter snapshots by title, file type, or content..."
                className="w-full h-8 pl-8 pr-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-400 outline-none"
              />
            </div>
          </div>
        )}

        {/* Snapshot List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-7 h-7 mx-auto mb-2 text-zinc-300 dark:text-zinc-700" />
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {history.length === 0 ? "No saved snapshots yet" : "No matching snapshots"}
              </p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                {history.length === 0
                  ? "Synthesize a specification and press Save (or Ctrl+S) to store it."
                  : "Try clearing or changing your search filter."}
              </p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-950/40 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 shrink-0">
                      {item.fileType === "PYTHON_WALLET.py"
                        ? "script.py"
                        : item.fileType === "STRUCTURED.json"
                        ? "spec.json"
                        : item.fileType}
                    </span>
                    <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {item.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2.5 mt-1 text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums">
                    <span>
                      {new Date(item.createdAt).toLocaleDateString()}{" "}
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span>•</span>
                    <span>{item.wordCount} words</span>
                  </div>
                </div>

                {/* Row Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="p-1.5 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                    title="Copy source"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    className="p-1.5 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                    title="Export file"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLoad(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white rounded-md transition-colors"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors"
                    title="Delete snapshot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
