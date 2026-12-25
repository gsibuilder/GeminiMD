export type SupportedFileType = "GEMINI.md" | "AGENTS.md" | "SYSTEM_PROMPT.md" | "PYTHON_WALLET.py" | "STRUCTURED.json";

export interface GenerationConfig {
  prompt: string;
  archetype: string;
  autonomyLevel: string;
  tone: string;
  fileType: SupportedFileType;
  techStack: string[];
  rules: string[];
  customInstructions?: string;
  pythonParserType?: "Regex & Text" | "JSON / RPC Stream";
}

export interface ArchetypePreset {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  tone: string;
  autonomyLevel: string;
  defaultPrompt: string;
  recommendedRules: string[];
  category?: "agent" | "parsing";
}

export interface SavedInstructionFile {
  id: string;
  title: string;
  fileType: string;
  markdown: string;
  createdAt: string;
  wordCount: number;
}

export interface SandboxCheck {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface SandboxValidationResult {
  fileType: SupportedFileType;
  passed: boolean;
  score: number;
  summary: string;
  checks: SandboxCheck[];
  metrics: Record<string, string | number>;
}

export interface SandboxSimulationResult {
  reply: string;
  source: "gemini" | "sandbox-engine";
  model: string;
  latencyMs: number;
  compliance: SandboxCheck[];
}
