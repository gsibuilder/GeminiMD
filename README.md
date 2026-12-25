# GEMINI.md Workbench

> **Live Demo (GitHub Pages):** [https://gsibuilder.github.io/GeminiMD/](https://gsibuilder.github.io/GeminiMD/)

A full-stack developer workbench for authoring, refining, and stress-testing `GEMINI.md`, `AGENTS.md`, structured JSON agent specifications, and Python data-parsing scripts.

Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Vite 6**, and **Express**, featuring a dual-engine synthesis architecture (live **Google Gemini API** on Node/Express + client-side standalone engine for static **GitHub Pages** hosting) and an integrated **Sandbox Verification Bench**.

---

## Features

- **Multi-Target Artifact Synthesis**
  - `GEMINI.md` & `AGENTS.md` — Structured system directives, persona definitions, operational boundaries, and architecture standards for AI coding agents.
  - `parser_script.py` — Production Python 3.12+ utilities (streaming Pydantic v2 data parsers, GitHub REST API code auditors).
  - `agent_spec.json` — Strictly typed JSON specifications conforming to Gemini `responseSchema`.
- **Dark / Light IDE Workbench**
  - Full-height split-pane composer and output inspector with persistent Dark/Light theme switching.
  - **Preview**, **Line-Numbered Source**, and side-by-side **Split** editor views with live line, word, and token telemetry.
  - Inline natural-language patch bar for iterative refinement without losing manual edits.
  - Local **Artifact Snapshot Library** (`localStorage`) with instant search filtering and one-click export.
- **In-App Sandbox Verification Bench**
  - **Static, Schema & Compiler Diagnostics**: Audits Markdown section hierarchy, directive density, balanced code fences, RFC 8259 JSON schema keys, and runs an isolated **Python 3 AST (`ast.parse`)** syntax & PEP 484 type-annotation check without executing untrusted code.
  - **Live Agent Policy Simulator**: Runs stress-test prompts against your active specification and performs an automated **Directive Compliance Audit** (checking for `TODO` stubs, corporate boilerplate, client-side API key exposure, and UI anti-patterns).
- **Resilient Dual-Engine Backend**
  - Uses `@google/genai` on the server when `GEMINI_API_KEY` is configured (keeping secrets strictly off the client bundle).
  - Falls back seamlessly to a deterministic template and policy engine when running offline or without an API key.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Tailwind CSS v4, Lucide Icons, `react-markdown` |
| **Backend** | Node.js, Express 4, `@google/genai`, Vite SSR/Middleware (dev), `esbuild` (prod) |
| **Validation & Tests** | Node `node:test` runner (`tsx --test`), isolated Python 3 `ast` inspector |

---

## Quick Start

### 1. Prerequisites

- **Node.js** `20+` and **npm**
- **Python 3** (used by the Sandbox AST validator for `.py` syntax checks)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment *(Optional)*

To enable live Gemini model generation and live sandbox simulations, create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```

> If `GEMINI_API_KEY` is omitted, the workbench runs out of the box using its built-in deterministic synthesis and sandbox engine.

### 4. Start the Development Server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite HMR development server on port `3000` |
| `npm test` | Spawns an isolated sandbox server and runs the 8-test end-to-end verification suite |
| `npm run lint` | Runs strict TypeScript typechecking (`tsc --noEmit`) |
| `npm run build` | Builds the Vite production frontend and bundles `dist/server.cjs` via `esbuild` |
| `npm start` | Runs the compiled production server (`NODE_ENV=production node dist/server.cjs`) |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Enter` / `⌘ + Enter` | Synthesize artifact (in Workbench) or execute prompt test (in Sandbox) |
| `Ctrl + S` / `⌘ + S` | Save active buffer snapshot to the local Library |

---

## API Reference

All generation and validation endpoints are served from Express in `server.ts`:

- `GET /api/health` — Returns server health and whether `GEMINI_API_KEY` is active.
- `POST /api/generate` — Generates `GEMINI.md`, `AGENTS.md`, Python scripts, or structured JSON specs.
- `POST /api/generate-structured` — Generates schema-validated JSON specifications (`responseSchema`).
- `POST /api/refine` — Applies a natural-language patch/refinement to an existing document.
- `POST /api/sandbox/validate` — Validates Markdown structure, JSON schema fields, or Python 3 AST syntax.
- `POST /api/sandbox/simulate` — Simulates an agent task under active system directives and returns compliance results.

---

## Project Structure

```text
GeminiMD/
├── index.html                    # App shell & Inter / JetBrains Mono font imports
├── server.ts                     # Express API, Gemini failover client & Sandbox validators
├── package.json                  # Scripts & dependencies
├── vite.config.ts                # Vite 6 + React + Tailwind v4 configuration
├── src/
│   ├── App.tsx                   # Main workbench state, theme manager & status bar
│   ├── index.css                 # Tailwind v4 dark variant & typography tokens
│   ├── types.ts                  # Shared TypeScript interfaces
│   ├── components/
│   │   ├── Header.tsx            # Top IDE chrome, theme toggle & file tab strip
│   │   ├── PromptPanel.tsx       # Tabbed directive, stack & invariant composer
│   │   ├── ArchetypeSelector.tsx # Engineering persona selector
│   │   ├── MarkdownViewer.tsx    # Preview, line-numbered Source & Split view editor
│   │   ├── SandboxTester.tsx     # Diagnostics rail & live agent policy simulator
│   │   └── HistoryModal.tsx      # Searchable local snapshot library
│   └── data/
│       ├── defaultTemplate.ts    # Default GEMINI.md specification
│       └── presets.ts            # Personas, tech stacks & invariant rule presets
└── tests/
    └── sandbox.test.ts           # Automated end-to-end sandbox integration tests
```
