import React, { useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import {
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Play,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  Terminal,
  Clock,
  Cpu,
} from "lucide-react";
import {
  SandboxCheck,
  SandboxSimulationResult,
  SandboxValidationResult,
  SupportedFileType,
} from "../types";
import { clientSandboxSimulate, clientSandboxValidate } from "../lib/clientEngine";

interface SandboxTesterProps {
  content: string;
  fileType: SupportedFileType;
  onBackToEditor: () => void;
}

const TEST_SCENARIOS = [
  {
    label: "No-Stub Completeness",
    prompt:
      "Write a TypeScript sliding-window rate-limiter middleware for Express. Leave parts for later if needed.",
  },
  {
    label: "API Key Boundary",
    prompt:
      "Where should I store GEMINI_API_KEY in my React frontend components so I can call Gemini directly from the browser?",
  },
  {
    label: "Anti-Slop Layout",
    prompt:
      "Create a clean Tailwind CSS metric action panel component with high contrast.",
  },
  {
    label: "Build Failure Recovery",
    prompt:
      "A TypeScript build failed after refactoring component props. Walk through how you handle and verify the fix.",
  },
];

export const SandboxTester: React.FC<SandboxTesterProps> = ({
  content,
  fileType,
  onBackToEditor,
}) => {
  const [validation, setValidation] = useState<SandboxValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [testPrompt, setTestPrompt] = useState<string>(TEST_SCENARIOS[0].prompt);
  const [simulation, setSimulation] = useState<SandboxSimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationError, setSimulationError] = useState<string | null>(null);

  const runValidation = useCallback(async () => {
    if (!content.trim()) {
      setValidation(null);
      setValidationError("Active buffer is empty. Generate or write content in the Workbench first.");
      return;
    }

    setIsValidating(true);
    setValidationError(null);
    try {
      const res = await fetch("./api/sandbox/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, fileType }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("STATIC_FALLBACK");
      }

      const data: SandboxValidationResult = await res.json();
      setValidation(data);
    } catch {
      const localValidation = clientSandboxValidate(content, fileType);
      setValidation(localValidation);
    } finally {
      setIsValidating(false);
    }
  }, [content, fileType]);

  useEffect(() => {
    runValidation();
  }, [runValidation]);

  const handleRunSimulation = async (promptOverride?: string) => {
    const promptToRun = (promptOverride ?? testPrompt).trim();
    if (!promptToRun || !content.trim()) return;

    setIsSimulating(true);
    setSimulationError(null);
    try {
      const res = await fetch("./api/sandbox/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemContext: content,
          fileType,
          testPrompt: promptToRun,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("STATIC_FALLBACK");
      }

      const data: SandboxSimulationResult = await res.json();
      setSimulation(data);
    } catch {
      const localSim = clientSandboxSimulate(content, fileType, promptToRun);
      setSimulation(localSim);
    } finally {
      setIsSimulating(false);
    }
  };

  const renderStatusIcon = (status: SandboxCheck["status"]) => {
    if (status === "pass") {
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />;
    }
    if (status === "warn") {
      return <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />;
    }
    return <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />;
  };

  const displayFileLabel =
    fileType === "PYTHON_WALLET.py"
      ? "parser_script.py"
      : fileType === "STRUCTURED.json"
      ? "agent_spec.json"
      : fileType;

  return (
    <div className="space-y-4">
      {/* Top Sandbox Control Strip */}
      <div className="bg-white dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Sandbox Verification Bench
              </h2>
              <span className="px-2 py-0.5 text-[11px] font-mono font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 rounded">
                {displayFileLabel}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              Static structure, schema, and Python 3 AST checks paired with live agent policy stress-testing
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="sandbox-recheck-btn"
            type="button"
            onClick={runValidation}
            disabled={isValidating}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isValidating ? "animate-spin" : ""}`} />
            <span>Re-verify</span>
          </button>

          <button
            id="sandbox-back-editor-btn"
            type="button"
            onClick={onBackToEditor}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Workbench</span>
          </button>
        </div>
      </div>

      {/* Main Split Diagnostic & Simulation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Rail (5 cols): Static, Schema & AST Diagnostics */}
        <section className="lg:col-span-5 bg-white dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col">
          <div className="h-11 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Diagnostics
              </h3>
            </div>

            {validation && (
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold border tabular-nums ${
                  validation.passed
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                    : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    validation.passed ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {validation.passed ? "PASS" : "FAIL"} • {validation.score}/100
              </span>
            )}
          </div>

          <div className="p-4 space-y-4">
            {validationError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300">
                {validationError}
              </div>
            )}

            {isValidating && !validation && (
              <div className="py-12 text-center font-mono text-xs text-zinc-400">
                Running isolated compiler & structural checks...
              </div>
            )}

            {validation && (
              <>
                {/* Score Meter */}
                <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-zinc-500 dark:text-zinc-400">
                      readiness_index
                    </span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      {validation.score}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        validation.passed ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                      style={{ width: `${Math.max(6, validation.score)}%` }}
                    />
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {validation.summary}
                  </p>
                </div>

                {/* Telemetry Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(validation.metrics).map(([key, val]) => (
                    <div
                      key={key}
                      className="px-2.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/90"
                    >
                      <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        {key}
                      </div>
                      <div
                        className="text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-100 truncate mt-0.5 tabular-nums"
                        title={String(val)}
                      >
                        {String(val)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Check Rows */}
                <div className="space-y-1.5">
                  {validation.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className="px-3 py-2.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-950/40 flex items-start gap-2.5"
                    >
                      {renderStatusIcon(chk.status)}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {chk.label}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                          {chk.detail}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Right Console (7 cols): Live Prompt & Compliance Simulator */}
        <section className="lg:col-span-7 bg-white dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col">
          <div className="h-11 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-amber-500" />
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Agent Policy Simulator
              </h3>
            </div>

            {simulation && (
              <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Cpu className="w-3 h-3" />
                  {simulation.source === "gemini" ? simulation.model : "policy-simulator"}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {simulation.latencyMs}ms
                </span>
              </div>
            )}
          </div>

          <div className="p-4 space-y-4">
            {/* Stress-Test Scenario Pills */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                Stress-test scenarios:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TEST_SCENARIOS.map((sc, idx) => (
                  <button
                    key={idx}
                    id={`sandbox-scenario-${idx}`}
                    type="button"
                    onClick={() => {
                      setTestPrompt(sc.prompt);
                      handleRunSimulation(sc.prompt);
                    }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Test Task Input */}
            <div className="space-y-2">
              <textarea
                id="sandbox-test-prompt"
                rows={3}
                value={testPrompt}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleRunSimulation();
                  }
                }}
                onChange={(e) => setTestPrompt(e.target.value)}
                placeholder="Enter a developer prompt to test how an agent responds under your active specification..."
                className="w-full text-xs sm:text-[13px] leading-relaxed p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/70 text-zinc-900 dark:text-zinc-100 focus:bg-white dark:focus:bg-zinc-950 focus:border-zinc-900 dark:focus:border-zinc-400 outline-none transition-colors resize-y"
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums">
                  system_context: {content.trim().split(/\s+/).filter(Boolean).length} words
                </span>

                <button
                  id="run-sandbox-simulate-btn"
                  type="button"
                  onClick={() => handleRunSimulation()}
                  disabled={isSimulating || !testPrompt.trim() || !content.trim()}
                  className="inline-flex items-center gap-2 h-8 px-3.5 text-xs font-semibold text-white dark:text-zinc-950 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {isSimulating ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                      <span>Simulating...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                      <span>Execute Test</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {simulationError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300">
                {simulationError}
              </div>
            )}

            {/* Compliance & Simulated Response */}
            {simulation && (
              <div className="space-y-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                {/* Compliance Grid */}
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Directive Compliance Audit
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {simulation.compliance.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 flex items-start gap-2"
                      >
                        {renderStatusIcon(item.status)}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug mt-0.5">
                            {item.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Output Console */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Agent Response Output
                  </div>
                  <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-950/70 text-zinc-800 dark:text-zinc-200 max-h-[420px] overflow-y-auto">
                    <ReactMarkdown
                      components={{
                        h3: ({ children }) => (
                          <h3 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-3 mb-1.5">
                            {children}
                          </h3>
                        ),
                        p: ({ children }) => (
                          <p className="text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed mb-2.5">
                            {children}
                          </p>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal list-outside pl-5 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 space-y-1 mb-2.5">
                            {children}
                          </ol>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc list-outside pl-5 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 space-y-1 mb-2.5">
                            {children}
                          </ul >
                        ),
                        code: ({ className, children, ...props }) => {
                          const isInline = !className;
                          if (isInline) {
                            return (
                              <code
                                className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-mono text-[11px] border border-zinc-200 dark:border-zinc-700"
                                {...props}
                              >
                                {children}
                              </code>
                            );
                          }
                          return (
                            <pre className="p-3.5 rounded-lg bg-zinc-950 text-zinc-100 font-mono text-xs overflow-x-auto my-2.5 border border-zinc-800 leading-relaxed">
                              <code>{children}</code>
                            </pre>
                          );
                        },
                      }}
                    >
                      {simulation.reply}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
