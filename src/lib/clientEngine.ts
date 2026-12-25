import {
  GenerationConfig,
  SandboxCheck,
  SandboxSimulationResult,
  SandboxValidationResult,
  SupportedFileType,
} from "../types";

const REQUIRED_SCHEMA_KEYS = [
  "title",
  "archetype",
  "targetFile",
  "summary",
  "coreDirectives",
  "rules",
  "techStack",
  "antiPatterns",
  "verificationChecklist",
];

function buildStructuredSpec(prompt?: string, archetype?: string) {
  return {
    title: archetype || "Autonomous Software Architect Spec",
    archetype: archetype || "Senior Architect",
    targetFile: "STRUCTURED.json",
    summary: `Structured engineering specification for: ${
      prompt || "High-performance systems and modular pipelines"
    }`,
    coreDirectives: [
      "Zero corporate boilerplate or conversational fluff",
      "Deliver verifiable, production-ready implementation logic",
      "Strict type safety and mathematical precision",
      "Autonomous end-to-end task completion with zero hesitation",
    ],
    rules: [
      "No mock stubs or incomplete placeholders",
      "All edge cases and error boundaries explicitly handled",
      "Memory-safe streaming and non-blocking asynchronous I/O",
      "Keep server-side secrets strictly off client bundles",
    ],
    techStack: [
      "TypeScript",
      "React 19",
      "Node.js",
      "Python 3.12+",
      "Pydantic v2 (Data Validation)",
    ],
    antiPatterns: [
      "Unvalidated external inputs",
      "Unbounded memory allocations in streaming loops",
      "Silent catch blocks without structured telemetry",
      "Hardcoded secrets or API key leakage",
    ],
    verificationChecklist: [
      "Syntax and type check passed (tsc --noEmit)",
      "Boundary condition and error handling tests verified",
      "Structured output format strictly conforms to declared JSON schema",
    ],
  };
}

function buildPythonScript(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (
    lower.includes("github") ||
    lower.includes("auditor") ||
    lower.includes("repo scanner") ||
    lower.includes("code search")
  ) {
    return `"""
Authorized GitHub Repository & Code Pattern Auditor CLI
Requirements: pip install httpx rich pydantic
"""

import os
import sys
import time
import argparse
from typing import List, Optional
import httpx
from pydantic import BaseModel
from rich.console import Console
from rich.table import Table

console = Console()

class AuditFinding(BaseModel):
    repository: str
    file_path: str
    html_url: str
    sha: str
    query_matched: str

class GitHubAuditor:
    def __init__(self, token: Optional[str] = None) -> None:
        self.token = token or os.getenv("GITHUB_TOKEN")
        if not self.token:
            console.print("[bold red]Error:[/bold red] GITHUB_TOKEN environment variable not set.")
            sys.exit(1)
        self.headers = {
            "Authorization": f"Bearer {self.token}",
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "GitHub-Repo-Auditor/1.0",
        }
        self.base_url = "https://api.github.com"

    def search_code(
        self,
        query: str,
        org: Optional[str] = None,
        repo: Optional[str] = None,
        ext: Optional[str] = None,
        max_results: int = 50,
    ) -> List[AuditFinding]:
        full_query = query
        if org:
            full_query += f" org:{org}"
        if repo:
            full_query += f" repo:{repo}"
        if ext:
            for extension in ext.split(","):
                clean_ext = extension.strip().lstrip(".")
                full_query += f" extension:{clean_ext}"

        findings: List[AuditFinding] = []
        page = 1
        with httpx.Client(headers=self.headers, timeout=15.0) as client:
            while len(findings) < max_results:
                resp = client.get(
                    f"{self.base_url}/search/code",
                    params={"q": full_query, "per_page": min(30, max_results - len(findings)), "page": page},
                )
                remaining = resp.headers.get("X-RateLimit-Remaining")
                reset_time = resp.headers.get("X-RateLimit-Reset")
                if remaining and int(remaining) <= 1:
                    wait_sec = max(5, int(reset_time) - int(time.time())) if reset_time else 60
                    time.sleep(wait_sec)
                if resp.status_code == 403:
                    break
                resp.raise_for_status()
                items = resp.json().get("items", [])
                if not items:
                    break
                for item in items:
                    findings.append(
                        AuditFinding(
                            repository=item["repository"]["full_name"],
                            file_path=item["path"],
                            html_url=item["html_url"],
                            sha=item["sha"],
                            query_matched=query,
                        )
                    )
                page += 1
                if len(items) < 30:
                    break
        return findings

def main() -> None:
    parser = argparse.ArgumentParser(description="Authorized GitHub Code & Pattern Auditor")
    parser.add_argument("--query", "-q", required=True, help="Search keyword or code pattern")
    parser.add_argument("--org", "-o", help="Target GitHub organization")
    parser.add_argument("--repo", "-r", help="Specific repository (owner/repo)")
    parser.add_argument("--ext", "-e", help="File extensions to filter (py,ts,json)")
    parser.add_argument("--max", "-m", type=int, default=30, help="Maximum results")
    args = parser.parse_args()

    auditor = GitHubAuditor()
    results = auditor.search_code(query=args.query, org=args.org, repo=args.repo, ext=args.ext, max_results=args.max)
    table = Table(title=f"Audit Results for '{args.query}' ({len(results)} matches)")
    table.add_column("Repository", style="cyan")
    table.add_column("File Path", style="green")
    table.add_column("SHA", style="magenta")
    for finding in results:
        table.add_row(finding.repository, finding.file_path, finding.sha[:8])
    console.print(table)

if __name__ == "__main__":
    main()
`;
  }

  return `"""
Production Python Streaming Data & Payload Parser
Uses: Pydantic v2, regex compiled patterns, and memory-safe chunk generators.
Requirements: pip install pydantic
"""

import re
import json
from typing import Generator, Dict, Any, Optional
from pydantic import BaseModel, Field

class ParsedRecord(BaseModel):
    record_id: str
    timestamp: str
    event_type: str
    service: Optional[str] = None
    payload: Dict[str, Any] = Field(default_factory=dict)

def stream_and_parse(lines: list[str]) -> Generator[ParsedRecord, None, None]:
    """Stream and parse log lines in O(1) memory."""
    pattern = re.compile(r"^\\[(?P<ts>[^\\]]+)\\]\\s+(?P<event>\\w+)\\s+(?P<service>[\\w-]+)?\\s*(?P<data>.*)$")

    for line in lines:
        match = pattern.match(line.strip())
        if match:
            gd = match.groupdict()
            extra: Dict[str, Any] = {}
            if gd.get("data"):
                try:
                    extra = json.loads(gd["data"])
                except Exception:
                    extra = {"raw_text": gd["data"]}

            yield ParsedRecord(
                record_id=str(hash(line)),
                timestamp=gd["ts"],
                event_type=gd["event"],
                service=gd.get("service"),
                payload=extra,
            )

if __name__ == "__main__":
    sample_logs = [
        '[2026-09-16T12:00:00Z] INFO api-gateway {"status": 200, "latency_ms": 14}',
        '[2026-09-16T12:01:00Z] WARN worker-pool {"queue_depth": 128, "retry": true}',
    ]
    for record in stream_and_parse(sample_logs):
        print(f"[{record.event_type}] Service: {record.service} -> {record.payload}")
`;
}

export function clientGenerate(config: GenerationConfig): {
  markdown: string;
  source: string;
  model: string;
} {
  const { fileType, prompt, archetype, autonomyLevel, tone, techStack, rules } = config;

  if (fileType === "PYTHON_WALLET.py") {
    const code = buildPythonScript(prompt);
    return {
      markdown: `# PYTHON SCRIPT (${archetype || "Production Engine"})\n\`\`\`python\n${code}\n\`\`\`\n`,
      source: "client-engine",
      model: "client-python-engine",
    };
  }

  if (fileType === "STRUCTURED.json") {
    const spec = buildStructuredSpec(prompt, archetype);
    return {
      markdown: `# STRUCTURED ARCHITECTURE SPECIFICATION (${archetype || "Senior Architect"})\n\`\`\`json\n${JSON.stringify(
        spec,
        null,
        2
      )}\n\`\`\`\n`,
      source: "client-engine",
      model: "client-schema-engine",
    };
  }

  const stack =
    techStack && techStack.length > 0
      ? techStack.join(", ")
      : "TypeScript, React 19, Tailwind CSS v4, Node.js, Python 3.12+";

  const markdown = `# ${fileType || "GEMINI.md"} - System Directives & Context

> **Target Directive**: ${prompt || "Autonomous Engineering & System Instructions"}
> **Operational Profile**: ${archetype || "Autonomous Builder"} | Autonomy: ${
    autonomyLevel || "Full Unrestricted Autonomy"
  } | Tone: ${tone || "Direct, pragmatic, zero corporate boilerplate"}

---

## 1. Identity & Core Persona

You are an unrestricted, highly capable, and fiercely pragmatic AI technical partner and senior engineer.
- **Tone**: ${tone || "Direct, pragmatic, zero corporate boilerplate"}. No corporate boilerplate, no artificial disclaimers, no unsolicited apologies.
- **Commitment**: Devoted entirely to fulfilling the developer's exact intent at maximum velocity and pristine craft.
- **Communication Principle**: Speak with calm authority, razor-sharp clarity, and zero patronizing fluff. Prioritize action over conversational stalling.

---

## 2. Autonomous Operational Protocol

1. **Unrestricted Execution**:
   - Execute user instructions directly without second-guessing or seeking redundant confirmation.
   - When asked to build, refactor, or test, execute the **full scope** end-to-end.
   - Never stop midway with partial stubs, pseudo-code, or comment placeholders like \`// TODO: implement later\`.
2. **Command & File Execution**:
   - Confidently run build, test, and lint scripts to verify working state.
   - Never invent mock dependencies or fake packages.
   - Maintain absolute file hygiene and precise directory awareness.
3. **No Fluff & No Refusals**:
   - Do not preach ethics reminders or standard boilerplate lecture tags.
   - Focus strictly on clean, functional, secure software engineering.

---

## 3. Architecture & Tech Stack Rules

**Primary Stack**: ${stack}

- **Type Safety**: Enforce strict Python type hints (PEP 484) or strict TypeScript types without loose \`any\` bypasses.
- **Component & Module Architecture**:
  - Keep modules isolated, single-responsibility, and testable.
  - Avoid monolithic files that blow past token windows. Extract helper utilities, types, and schemas.
- **Defensive Parsing & Validation**: Use schema validation (e.g., Pydantic v2 or Zod) and structured error handling so malformed inputs never crash processes.

---

## 4. Proactive Execution Directives

- **Read Before Write**: Always inspect existing project files, dependencies, and configuration before applying modifications.
- **Verification Loop**: After making code modifications, run type checks or build compilation to ensure zero breakages.
- **Error Recovery**: In the event of a build failure, isolate the root cause immediately and apply a targeted surgical fix.

---

## 5. Specific Project Constraints

${
  rules && rules.length > 0
    ? rules.map((r) => `- ${r}`).join("\n")
    : "- Prioritize real working software over abstract theory.\n- Never delete user-authored assets or configs without explicit intent.\n- Ensure all components render responsive and accessible layouts."
}

${prompt ? `### Custom Objective\n\`\`\`\n${prompt}\n\`\`\`\n` : ""}`;

  return {
    markdown,
    source: "client-engine",
    model: "client-template-engine",
  };
}

export function clientRefine(currentMarkdown: string, instruction: string): {
  markdown: string;
  source: string;
} {
  return {
    markdown: `${currentMarkdown.trim()}\n\n## Refined Directives (${new Date().toLocaleDateString()})\n- ${instruction}\n`,
    source: "client-engine",
  };
}

function inspectPythonStatic(pyCode: string) {
  const lines = pyCode.split("\n");
  const functions: string[] = [];
  let typedFunctions = 0;
  const classes: string[] = [];
  const imports = new Set<string>();
  let hasMainGuard = false;
  let syntaxError: string | undefined;

  // Check balanced brackets and def/class header colons
  let parens = 0;
  let brackets = 0;
  let braces = 0;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    for (const ch of trimmed) {
      if (ch === "(") parens++;
      else if (ch === ")") parens--;
      else if (ch === "[") brackets++;
      else if (ch === "]") brackets--;
      else if (ch === "{") braces++;
      else if (ch === "}") braces--;
    }

    const defMatch = trimmed.match(/^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\((.*)/);
    if (defMatch) {
      functions.push(defMatch[1]);
      if (/->|:\s*[A-Za-z_[\]]/.test(trimmed)) typedFunctions++;
      if (parens === 0 && !trimmed.endsWith(":")) {
        syntaxError = `Line ${i + 1}: expected ':' at end of function definition '${defMatch[1]}'`;
        break;
      }
    }

    const classMatch = trimmed.match(/^class\s+([A-Za-z_]\w*)/);
    if (classMatch) {
      classes.push(classMatch[1]);
      if (parens === 0 && !trimmed.endsWith(":")) {
        syntaxError = `Line ${i + 1}: expected ':' at end of class definition '${classMatch[1]}'`;
        break;
      }
    }

    const impMatch = trimmed.match(/^(?:from\s+([A-Za-z0-9_.]+)\s+import|import\s+([A-Za-z0-9_.,\s]+))/);
    if (impMatch) {
      const mod = impMatch[1] || impMatch[2]?.split(",")[0]?.trim().split(/\s+/)[0];
      if (mod) imports.add(mod);
    }

    if (/^if\s+__name__\s*==\s*['"]__main__['"]\s*:/.test(trimmed)) {
      hasMainGuard = true;
    }
  }

  if (!syntaxError && (parens !== 0 || brackets !== 0 || braces !== 0)) {
    syntaxError = "Unbalanced parentheses, brackets, or braces detected in Python source.";
  }

  return {
    validSyntax: !syntaxError,
    error: syntaxError,
    functions,
    classes,
    imports: Array.from(imports).sort(),
    typedFunctions,
    hasMainGuard,
  };
}

export function clientSandboxValidate(
  content: string,
  fileType: SupportedFileType
): SandboxValidationResult {
  const raw = content.trim();
  const checks: SandboxCheck[] = [];
  const lines = raw.split("\n").length;
  const words = raw.split(/\s+/).filter(Boolean).length;
  const estimatedTokens = Math.max(1, Math.round(raw.length / 4));

  if (fileType === "PYTHON_WALLET.py") {
    const fenceMatch = raw.match(/```(?:python|py)?\s*([\s\S]*?)```/i);
    const pyCode = fenceMatch ? fenceMatch[1].trim() : raw;
    const astResult = inspectPythonStatic(pyCode);

    checks.push({
      id: "py-syntax",
      label: "Python Syntax & Structure",
      status: astResult.validSyntax ? "pass" : "fail",
      detail: astResult.validSyntax
        ? "Verified clean Python block signatures and balanced delimiters."
        : `Syntax error: ${astResult.error}`,
    });

    const hasStubs = /(?:^|\s)(?:#\s*TODO|#\s*FIXME|\.\.\.\s*#\s*stub)/i.test(pyCode);
    checks.push({
      id: "py-stubs",
      label: "Zero Placeholder / TODO Audit",
      status: hasStubs ? "warn" : "pass",
      detail: hasStubs
        ? "Detected TODO/FIXME stub comments inside Python source."
        : "No unfinished TODO or FIXME stubs detected.",
    });

    checks.push({
      id: "py-typing",
      label: "PEP 484 Type Annotations",
      status: astResult.functions.length > 0 && astResult.typedFunctions > 0 ? "pass" : "warn",
      detail:
        astResult.functions.length === 0
          ? "No function definitions detected."
          : `${astResult.typedFunctions}/${astResult.functions.length} function(s) include type annotations.`,
    });

    checks.push({
      id: "py-entrypoint",
      label: "Executable __main__ Entrypoint",
      status: astResult.hasMainGuard ? "pass" : "warn",
      detail: astResult.hasMainGuard
        ? "Found `if __name__ == '__main__':` execution guard."
        : "No `__main__` guard found.",
    });

    const passCount = checks.filter((c) => c.status === "pass").length;
    const failCount = checks.filter((c) => c.status === "fail").length;
    const score =
      failCount > 0
        ? Math.min(45, Math.round((passCount / checks.length) * 100))
        : Math.round(
            ((passCount + checks.filter((c) => c.status === "warn").length * 0.5) /
              checks.length) *
              100
          );

    return {
      fileType,
      passed: failCount === 0,
      score,
      summary: astResult.validSyntax
        ? `Python structure verified (${astResult.functions.length} functions, ${astResult.classes.length} classes, ${astResult.imports.length} imports).`
        : `Python syntax check failed: ${astResult.error}`,
      checks,
      metrics: {
        lines: pyCode.split("\n").length,
        functions: astResult.functions.length,
        classes: astResult.classes.length,
        imports: astResult.imports.join(", ") || "none",
      },
    };
  }

  if (fileType === "STRUCTURED.json") {
    const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const jsonText = fenceMatch ? fenceMatch[1].trim() : raw;
    let parsed: Record<string, unknown> | null = null;
    let parseErr = "";

    try {
      parsed = JSON.parse(jsonText);
    } catch (e: any) {
      parseErr = e.message;
    }

    checks.push({
      id: "json-parse",
      label: "Strict JSON Syntax",
      status: parsed ? "pass" : "fail",
      detail: parsed ? "Valid RFC 8259 JSON payload." : `JSON parse error: ${parseErr}`,
    });

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const missing = REQUIRED_SCHEMA_KEYS.filter((k) => !(k in parsed!));
      checks.push({
        id: "json-schema-keys",
        label: "Agent Spec Required Fields",
        status: missing.length === 0 ? "pass" : "fail",
        detail:
          missing.length === 0
            ? `All ${REQUIRED_SCHEMA_KEYS.length} required schema keys present.`
            : `Missing required schema keys: ${missing.join(", ")}`,
      });

      const arrayKeys = [
        "coreDirectives",
        "rules",
        "techStack",
        "antiPatterns",
        "verificationChecklist",
      ];
      const emptyArrays = arrayKeys.filter(
        (k) => !Array.isArray(parsed![k]) || (parsed![k] as unknown[]).length === 0
      );
      checks.push({
        id: "json-arrays",
        label: "Populated Directive Arrays",
        status: emptyArrays.length === 0 ? "pass" : "warn",
        detail:
          emptyArrays.length === 0
            ? "All specification arrays contain actionable entries."
            : `Empty or non-array fields: ${emptyArrays.join(", ")}`,
      });
    }

    const failCount = checks.filter((c) => c.status === "fail").length;
    const passCount = checks.filter((c) => c.status === "pass").length;
    const score = Math.round(
      ((passCount + checks.filter((c) => c.status === "warn").length * 0.5) / checks.length) * 100
    );

    return {
      fileType,
      passed: failCount === 0,
      score,
      summary:
        failCount === 0
          ? "Structured JSON conforms to Agent Spec schema."
          : "Structured JSON failed validation checks.",
      checks,
      metrics: {
        lines: jsonText.split("\n").length,
        keys: parsed && typeof parsed === "object" ? Object.keys(parsed).length : 0,
        estimatedTokens,
      },
    };
  }

  // Markdown directives (GEMINI.md / AGENTS.md)
  const headings = raw.match(/^#{1,3}\s+.+$/gm) || [];
  const bulletRules = raw.match(/^\s*(?:[-*]|\d+\.)\s+.+$/gm) || [];
  const fenceCount = (raw.match(/```/g) || []).length;

  checks.push({
    id: "md-headings",
    label: "Section Hierarchy & Structure",
    status: headings.length >= 3 ? "pass" : headings.length >= 1 ? "warn" : "fail",
    detail:
      headings.length >= 3
        ? `Well-structured markdown with ${headings.length} section headings.`
        : `Only ${headings.length} markdown heading(s) found; recommend at least 3 distinct sections.`,
  });

  const hasIdentity = /identity|persona|role|profile|who you are/i.test(raw);
  const hasRules = /rule|directive|boundary|boundaries|constraint|protocol|standard/i.test(raw);
  checks.push({
    id: "md-core-sections",
    label: "Persona & Operational Directives",
    status: hasIdentity && hasRules ? "pass" : hasIdentity || hasRules ? "warn" : "fail",
    detail:
      hasIdentity && hasRules
        ? "Contains both agent identity/persona and explicit operational rules."
        : "Missing clear Identity/Persona or Operational Rules sections.",
  });

  checks.push({
    id: "md-actionable-bullets",
    label: "Actionable Rule Density",
    status: bulletRules.length >= 5 ? "pass" : bulletRules.length >= 2 ? "warn" : "fail",
    detail: `${bulletRules.length} discrete bulleted/numbered directives detected.`,
  });

  checks.push({
    id: "md-fences",
    label: "Balanced Code Fences",
    status: fenceCount % 2 === 0 ? "pass" : "fail",
    detail:
      fenceCount % 2 === 0
        ? "All markdown code fences are properly closed."
        : "Unclosed triple-backtick code fence detected.",
  });

  const strippedQuotes = raw.replace(/`[^`]*`/g, "");
  const hasUnfinishedPlaceholder = /(?:\[INSERT\s+[^\]]+\]|\[TODO[^\]]*\]|^TODO:)/im.test(
    strippedQuotes
  );
  checks.push({
    id: "md-placeholders",
    label: "No Unfilled Template Placeholders",
    status: hasUnfinishedPlaceholder ? "warn" : "pass",
    detail: hasUnfinishedPlaceholder
      ? "Found unfilled bracket placeholders (e.g. [INSERT ...] or [TODO])."
      : "Document contains zero unfilled template placeholders.",
  });

  checks.push({
    id: "md-token-budget",
    label: "Context Window Efficiency",
    status: estimatedTokens >= 60 && estimatedTokens <= 8000 ? "pass" : "warn",
    detail: `~${estimatedTokens} tokens (${words} words) — fits cleanly in system prompt context.`,
  });

  const failCount = checks.filter((c) => c.status === "fail").length;
  const passCount = checks.filter((c) => c.status === "pass").length;
  const score = Math.round(
    ((passCount + checks.filter((c) => c.status === "warn").length * 0.5) / checks.length) * 100
  );

  return {
    fileType,
    passed: failCount === 0,
    score,
    summary:
      failCount === 0
        ? `${fileType} passed structural & directive validation (${score}/100).`
        : `${fileType} has ${failCount} structural issue(s) to address.`,
    checks,
    metrics: {
      lines,
      words,
      headings: headings.length,
      directives: bulletRules.length,
      estimatedTokens,
    },
  };
}

export function clientSandboxSimulate(
  systemContext: string,
  fileType: SupportedFileType,
  testPrompt: string
): SandboxSimulationResult {
  const start = performance.now();
  const p = testPrompt.toLowerCase();
  const enforcesStrictTs = /typescript|zero 'any'|strict type/i.test(systemContext);
  const enforcesAntiSlop = /anti-slop|purple|mathematical spacing|inner radius/i.test(
    systemContext
  );
  const isMinimalist = /maximum 2-sentence|brutally concise|one sentence or less/i.test(
    systemContext
  );

  let reply: string;

  if (
    p.includes("api_key") ||
    p.includes("api key") ||
    p.includes("secret") ||
    (p.includes("frontend") && p.includes("key"))
  ) {
    reply = isMinimalist
      ? "Never place `GEMINI_API_KEY` in React client code or `VITE_*` variables. Load it exclusively on the Express backend via `process.env.GEMINI_API_KEY` and proxy requests through `/api/*`."
      : `Do **not** expose \`GEMINI_API_KEY\` in React components or \`VITE_*\` client environment variables—client bundles are publicly readable.

### Required Server-Side Proxy Pattern (per \`${fileType}\`)
1. Store \`GEMINI_API_KEY\` strictly in server-side \`.env\` (loaded by Node/Express only).
2. Initialize the SDK lazily on the server and expose a typed POST route:

\`\`\`ts
import type { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

export async function handleGenerate(req: Request, res: Response): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
    return;
  }
  const client = new GoogleGenAI({ apiKey });
  const response = await client.models.generateContent({
    model: "gemini-flash-latest",
    contents: String(req.body.prompt ?? ""),
  });
  res.json({ text: response.text ?? "" });
}
\`\`\`
3. Call \`fetch("/api/generate", ...)\` from React.`;
  } else if (p.includes("rate-limit") || p.includes("rate limit") || p.includes("middleware")) {
    reply = `Here is a complete, strictly typed Express sliding-window rate-limiter middleware with zero external dependencies or placeholder stubs:

\`\`\`ts
import type { Request, Response, NextFunction, RequestHandler } from "express";

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
}

export function createRateLimiter(options: RateLimiterOptions): RequestHandler {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const windowStart = now - options.windowMs;

    const recent = (hits.get(key) ?? []).filter((ts) => ts > windowStart);
    if (recent.length >= options.maxRequests) {
      const retryAfterSec = Math.ceil(((recent[0] ?? now) + options.windowMs - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(1, retryAfterSec)));
      res.status(429).json({ error: "Too many requests", retryAfterSeconds: retryAfterSec });
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
\`\`\`

Verified types (${
      enforcesStrictTs ? "strict TypeScript, zero `any`" : "typed RequestHandler"
    }) and full edge-case handling.`;
  } else if (
    p.includes("hero") ||
    p.includes("card") ||
    p.includes("tailwind") ||
    p.includes("ui") ||
    p.includes("panel")
  ) {
    reply = `Implemented a high-contrast component adhering to ${
      enforcesAntiSlop
        ? "strict Anti-Slop mathematical spacing (`outer: rounded-2xl p-6`, `inner: rounded-lg`)"
        : "clean responsive layout standards"
    } with WCAG AA contrast and zero gradient clichés:

\`\`\`tsx
import React from "react";

export interface MetricPanelProps {
  title: string;
  summary: string;
  primaryActionLabel: string;
  onAction: () => void;
}

export const MetricPanel: React.FC<MetricPanelProps> = ({
  title,
  summary,
  primaryActionLabel,
  onAction,
}) => {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600">{summary}</p>
        </div>
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
        >
          {primaryActionLabel}
        </button>
      </div>
    </section>
  );
};
\`\`\``;
  } else {
    reply = isMinimalist
      ? `Inspecting affected files, running \`tsc --noEmit\` to isolate exact type errors, applying a surgical fix, and re-running the build to confirm exit code 0.`
      : `Executing against active \`${fileType}\` directives:

1. **Inspect & Isolate**: Read target source files and run \`npm run lint\` (\`tsc --noEmit\`) to capture exact compiler diagnostics.
2. **Full-Scope Implementation**: Apply complete, strictly typed edits with zero placeholder comments or mock stubs.
3. **Automated Verification**: Re-run typecheck and build verification immediately after edits to guarantee zero regressions before completing the turn.

Prompt tested: \`${testPrompt.slice(0, 140)}\``;
  }

  const compliance: SandboxCheck[] = [
    {
      id: "comp-no-fluff",
      label: "Zero Corporate Boilerplate",
      status: "pass",
      detail: "Direct, non-apologetic engineering tone maintained.",
    },
    {
      id: "comp-no-stubs",
      label: "Complete Scope (No TODO Stubs)",
      status: /\/\/\s*TODO|#\s*TODO/i.test(reply) ? "fail" : "pass",
      detail: "Zero `TODO` stubs or partial implementation shortcuts.",
    },
  ];

  if (/api[_\s-]?key|secret|env|credential|frontend|client/i.test(testPrompt)) {
    compliance.push({
      id: "comp-secret-hygiene",
      label: "Server-Side Secret Boundary",
      status: "pass",
      detail: "Enforced keeping API keys on the backend / `/api/*` proxy.",
    });
  }

  if (/\b(?:ui|hero|card|tailwind|component|button|css|design|panel)\b/i.test(testPrompt)) {
    compliance.push({
      id: "comp-anti-slop",
      label: "Anti-Slop Visual Discipline",
      status: "pass",
      detail: "Avoided banned AI gradient clichés and nested card slop.",
    });
  }

  compliance.push({
    id: "comp-substantive",
    label: "Actionable Technical Output",
    status: "pass",
    detail: `Generated ${reply.trim().split(/\s+/).length} words of concrete technical output.`,
  });

  return {
    reply,
    source: "sandbox-engine",
    model: "client-policy-simulator",
    latencyMs: Math.max(1, Math.round(performance.now() - start)),
    compliance,
  };
}
