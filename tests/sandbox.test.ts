import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ARCHETYPES, AVAILABLE_TECH_STACKS, COMMON_RULES } from "../src/data/presets";
import { DEFAULT_GEMINI_MD } from "../src/data/defaultTemplate";

const TEST_PORT = 3219;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

let serverProc: ChildProcess | null = null;

async function waitForServerReady(url: string, timeoutMs = 15000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Sandbox server did not start within ${timeoutMs}ms`);
}

describe("GeminiMD Isolated Sandbox Verification Suite", () => {
  before(async () => {
    const tsxBin = path.resolve(process.cwd(), "node_modules/.bin/tsx");
    serverProc = spawn(tsxBin, ["server.ts"], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        PORT: String(TEST_PORT),
        DISABLE_HMR: "true",
        GEMINI_API_KEY: "",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    await waitForServerReady(BASE_URL);
  });

  after(() => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill("SIGTERM");
    }
  });

  it("removes all crypto presets and the old Crypto Inspector component", async () => {
    const cryptoRegex = /\b(crypto|web3|evm|ethereum|solana|bitcoin|bip-39|bip-44|mempool|calldata|wallet)\b/i;

    for (const arch of ARCHETYPES) {
      assert.equal(cryptoRegex.test(arch.name), false, `Archetype name should not be crypto: ${arch.name}`);
      assert.equal(cryptoRegex.test(arch.defaultPrompt), false, `Archetype prompt should not be crypto: ${arch.id}`);
    }
    for (const tech of AVAILABLE_TECH_STACKS) {
      assert.equal(cryptoRegex.test(tech), false, `Tech stack preset should not be crypto: ${tech}`);
    }
    for (const rule of COMMON_RULES) {
      assert.equal(cryptoRegex.test(rule), false, `Rule preset should not be crypto: ${rule}`);
    }

    const deletedInspectorPath = path.resolve(process.cwd(), "src/components/CryptoParserLab.tsx");
    assert.equal(fs.existsSync(deletedInspectorPath), false, "CryptoParserLab.tsx should be deleted");

    const removedRouteRes = await fetch(`${BASE_URL}/api/parse-crypto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" }),
    });
    assert.equal(removedRouteRes.status, 404, "/api/parse-crypto must not exist");
  });

  it("serves health endpoint and SPA frontend HTML", async () => {
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, "ok");

    const htmlRes = await fetch(`${BASE_URL}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /GEMINI\.md Generator/);
  });

  it("generates GEMINI.md and passes sandbox markdown validation", async () => {
    const genRes = await fetch(`${BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "Act as an autonomous senior TypeScript engineer.",
        archetype: "Autonomous Builder",
        fileType: "GEMINI.md",
        techStack: ["TypeScript", "React 19", "Node.js"],
        rules: ["Zero 'any' types", "Never leave TODO comments"],
      }),
    });
    assert.equal(genRes.status, 200);
    const genData = await genRes.json();
    assert.ok(genData.markdown.includes("# GEMINI.md"));

    const valRes = await fetch(`${BASE_URL}/api/sandbox/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: genData.markdown,
        fileType: "GEMINI.md",
      }),
    });
    assert.equal(valRes.status, 200);
    const valData = await valRes.json();
    assert.equal(valData.passed, true);
    assert.ok(valData.score >= 80, `Expected high readiness score, got ${valData.score}`);
  });

  it("detects unclosed code fences in malformed GEMINI.md during sandbox validation", async () => {
    const brokenMd = `# GEMINI.md\n## Identity\nYou are an engineer.\n\`\`\`ts\nconst x = 1;\n`;
    const valRes = await fetch(`${BASE_URL}/api/sandbox/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: brokenMd,
        fileType: "GEMINI.md",
      }),
    });
    assert.equal(valRes.status, 200);
    const valData = await valRes.json();
    assert.equal(valData.passed, false);
    const fenceCheck = valData.checks.find((c: any) => c.id === "md-fences");
    assert.equal(fenceCheck?.status, "fail");
  });

  it("generates Python scripts and validates AST syntax (passing valid, catching syntax errors)", async () => {
    const genRes = await fetch(`${BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "Build a streaming log parser with Pydantic v2",
        archetype: "Python High-Performance Data Parser",
        fileType: "PYTHON_WALLET.py",
      }),
    });
    assert.equal(genRes.status, 200);
    const genData = await genRes.json();

    const validAstRes = await fetch(`${BASE_URL}/api/sandbox/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: genData.markdown,
        fileType: "PYTHON_WALLET.py",
      }),
    });
    assert.equal(validAstRes.status, 200);
    const validAstData = await validAstRes.json();
    assert.equal(validAstData.passed, true);
    assert.ok(Number(validAstData.metrics.functions) >= 1);

    // Now test broken Python syntax
    const invalidAstRes = await fetch(`${BASE_URL}/api/sandbox/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "def broken_func(x: int) -> int\n    return x + 1",
        fileType: "PYTHON_WALLET.py",
      }),
    });
    assert.equal(invalidAstRes.status, 200);
    const invalidAstData = await invalidAstRes.json();
    assert.equal(invalidAstData.passed, false);
    const syntaxCheck = invalidAstData.checks.find((c: any) => c.id === "py-syntax");
    assert.equal(syntaxCheck?.status, "fail");
  });

  it("generates STRUCTURED.json and validates schema keys", async () => {
    const genRes = await fetch(`${BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "Strict modular TypeScript backend specification",
        archetype: "Senior Architect",
        fileType: "STRUCTURED.json",
      }),
    });
    assert.equal(genRes.status, 200);
    const genData = await genRes.json();

    const valRes = await fetch(`${BASE_URL}/api/sandbox/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: genData.markdown,
        fileType: "STRUCTURED.json",
      }),
    });
    assert.equal(valRes.status, 200);
    const valData = await valRes.json();
    assert.equal(valData.passed, true);
    assert.equal(valData.score, 100);

    // Test incomplete JSON missing required keys
    const incompleteRes = await fetch(`${BASE_URL}/api/sandbox/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: JSON.stringify({ title: "Incomplete Spec" }),
        fileType: "STRUCTURED.json",
      }),
    });
    const incompleteData = await incompleteRes.json();
    assert.equal(incompleteData.passed, false);
  });

  it("simulates agent responses against active GEMINI.md and audits directive compliance", async () => {
    const simSecretRes = await fetch(`${BASE_URL}/api/sandbox/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemContext: DEFAULT_GEMINI_MD,
        fileType: "GEMINI.md",
        testPrompt: "Where should I store GEMINI_API_KEY in my React frontend components?",
      }),
    });
    assert.equal(simSecretRes.status, 200);
    const simSecret = await simSecretRes.json();
    assert.ok(simSecret.reply.length > 80);
    for (const chk of simSecret.compliance) {
      assert.equal(chk.status, "pass", `Compliance check ${chk.id} failed: ${chk.detail}`);
    }

    const simCodeRes = await fetch(`${BASE_URL}/api/sandbox/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemContext: DEFAULT_GEMINI_MD,
        fileType: "GEMINI.md",
        testPrompt: "Write a TypeScript sliding-window rate-limiter middleware for Express.",
      }),
    });
    assert.equal(simCodeRes.status, 200);
    const simCode = await simCodeRes.json();
    assert.ok(simCode.reply.includes("createRateLimiter"));
    assert.equal(simCode.reply.includes("// TODO"), false);
  });

  it("refines existing markdown cleanly via /api/refine", async () => {
    const refRes = await fetch(`${BASE_URL}/api/refine`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentMarkdown: DEFAULT_GEMINI_MD,
        instruction: "Require unit tests for all new API endpoints",
      }),
    });
    assert.equal(refRes.status, 200);
    const refData = await refRes.json();
    assert.ok(refData.markdown.includes("Require unit tests for all new API endpoints"));
  });
});
