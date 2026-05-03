# ⚡ NextPlay AI

> **Describe a game in plain English → Four AI agents build it into a playable HTML5 game in seconds.**

NextPlay AI is an AI-powered game generation platform that transforms natural language descriptions into fully playable HTML5 Canvas browser games. No coding required — just describe your idea and watch it come alive.

---

## 🎮 How It Works

You type a game idea like *"a retro space shooter with neon visuals, power-ups, and boss fights"*, and **three specialized AI agents** work in a sequential pipeline to design, style, and code a complete game — all streamed to your browser in real-time.

```
User Prompt → Concept Architect → Pixel Weaver → Code Conjurer → Playable Game
```

---

## 🤖 The Agent Pipeline

NextPlay AI uses a **multi-agent architecture** where each agent is a specialized AI with its own system prompt, role, and configuration. They work sequentially — each agent's output feeds into the next.

### 1. 🏗️ Concept Architect

| Property | Detail |
|----------|--------|
| **Role** | Game Design Expert |
| **AI Model** | Llama 4 Scout 17B (via Groq) / Gemini 2.0 Flash Lite (fallback) |
| **Temperature** | 0.8 (creative) |
| **Max Tokens** | 800 |

**What it does:**
Takes the user's plain-English game description and produces a structured game design document including:
- Game title and genre
- Core mechanics and rules
- Game entities (player, enemies, obstacles, power-ups)
- Control scheme (arrow keys + space)
- Game states (menu → play → game over)
- Scoring system and win/lose conditions

**Example output:** A detailed blueprint like *"Title: Neon Blaster — Genre: Top-down Space Shooter — Player: triangle ship, 3 lives, can shoot lasers..."*

---

### 2. 🎨 Pixel Weaver

| Property | Detail |
|----------|--------|
| **Role** | Visual Designer |
| **AI Model** | Llama 4 Scout 17B (via Groq) / Gemini 2.0 Flash Lite (fallback) |
| **Temperature** | 0.7 (balanced creativity) |
| **Max Tokens** | 800 |

**What it does:**
Receives the Concept Architect's game design and creates a visual specification including:
- Color palette (hex codes for backgrounds, entities, UI)
- Entity shapes and sizes (Canvas 2D primitives — no external images)
- Background design and atmosphere
- Animation styles (particle effects, glow, trails)
- UI layout and typography

**Example output:** *"Background: #0a0a1a deep space — Player: cyan triangle 30x25px with engine glow — Enemies: red hexagons with pulsing opacity..."*

---

### 3. 💻 Code Conjurer

| Property | Detail |
|----------|--------|
| **Role** | Game Developer |
| **AI Model** | Llama 4 Scout 17B (via Groq) / Gemini 2.0 Flash Lite (fallback) |
| **Temperature** | 0.2 (precise, deterministic) |
| **Max Tokens** | 4500 |

**What it does:**
Takes both the game design AND visual spec, then writes a **complete, self-contained HTML file** with embedded CSS and JavaScript. The output includes:
- Full HTML5 Canvas game (800×600)
- 60fps game loop using `requestAnimationFrame`
- Smooth keyboard input handling (keydown/keyup)
- Collision detection
- State machine (menu screen → gameplay → game over with restart)
- Scoring system
- All visual styling from the Pixel Weaver's spec

**This agent has the lowest temperature (0.2)** to ensure reliable, bug-free code generation.

---

### 4. 🐛 Bug Slayer *(Reserved)*

| Property | Detail |
|----------|--------|
| **Role** | QA & Debugging |
| **Status** | Currently skipped on free tier |

**What it would do:**
Reviews the generated code for bugs, logic errors, and playability issues. Fixes broken collision detection, unresponsive controls, and ensures smooth gameplay. This agent is defined in the pipeline UI but skipped during generation to stay within API rate limits.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Landing  │  │  Game Studio │  │   Live Preview    │  │
│  │  Page    │──│   (Forge)    │──│  (iframe sandbox) │  │
│  └──────────┘  └──────────────┘  └───────────────────┘  │
│                       │                                  │
│              SSE Stream (real-time)                       │
│                       │                                  │
│  ┌────────────────────▼─────────────────────────────┐    │
│  │           /api/generate (Route Handler)           │    │
│  │                                                   │    │
│  │  concept-architect → pixel-weaver → code-conjurer │    │
│  │       │                    │              │        │    │
│  │       └────────────────────┴──────────────┘        │    │
│  │              Sequential Pipeline                   │    │
│  └──────────────────────────────────────────────────┘    │
│                       │                                  │
│              ┌────────▼────────┐                         │
│              │   AI Providers  │                         │
│              │  ┌────────────┐ │                         │
│              │  │   Groq     │ │  Primary (Llama 4)      │
│              │  │  (Primary) │ │                         │
│              │  └─────┬──────┘ │                         │
│              │        │ fail?  │                         │
│              │  ┌─────▼──────┐ │                         │
│              │  │  Gemini    │ │  Fallback (Flash Lite)  │
│              │  │ (Fallback) │ │                         │
│              │  └────────────┘ │                         │
│              └─────────────────┘                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🛡️ Reliability Features

| Feature | Description |
|---------|-------------|
| **Dual-Provider Fallback** | If Groq fails, automatically retries with Google Gemini |
| **Auto-Retry with Backoff** | Detects 429 rate-limit errors, parses retry delay, and waits accordingly |
| **Inter-Agent Delay** | 25-second cooldown between agents to respect free-tier TPM limits |
| **HTML Extraction** | Smart parser that extracts valid HTML from markdown code fences or raw output |
| **SSE Streaming** | Real-time Server-Sent Events so users see each agent's progress live |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 13 (App Router) |
| **Language** | TypeScript |
| **Frontend** | React 18, HTML5 Canvas (for games) |
| **Styling** | Vanilla CSS (dark mode, glassmorphism, micro-animations) |
| **AI — Primary** | Groq API (Llama 4 Scout 17B 16E Instruct) |
| **AI — Fallback** | Google Gemini API (Gemini 2.0 Flash Lite) |
| **Streaming** | Server-Sent Events (SSE) |
| **Game Output** | Self-contained HTML5 files (embeddable, downloadable) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Groq API key ([Get one free](https://console.groq.com))
- Gemini API key ([Get one free](https://aistudio.google.com))

### Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/your-username/nextplay-ai.git
   cd nextplay-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API keys**

   Create a `.env.local` file in the root:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the dev server**
   ```bash
   npm run dev
   ```

5. **Open** [http://localhost:3000](http://localhost:3000) and start creating games! 🎮

---

## 📁 Project Structure

```
nextplay-ai/
├── src/
│   ├── app/
│   │   ├── api/generate/route.ts   # Agent pipeline API (SSE streaming)
│   │   ├── forge/page.tsx          # Game Studio — prompt input + live preview
│   │   ├── page.tsx                # Landing page
│   │   ├── layout.tsx              # Root layout + metadata
│   │   └── globals.css             # Full design system (dark mode, glassmorphism)
│   ├── lib/
│   │   ├── agents.ts               # Agent configs (system prompts, temperature, tokens)
│   │   └── providers.ts            # AI provider logic (Groq, Gemini, retry, fallback)
│   └── types/
│       └── index.ts                # TypeScript types & initial agent state
├── .env.local                      # API keys (not committed)
├── package.json
└── tsconfig.json
```

---

## ✨ Features

- 🎯 **Natural Language → Game** — Just describe what you want
- 🤖 **Multi-Agent Pipeline** — 3 specialized AI agents collaborate sequentially
- 📡 **Real-Time Streaming** — Watch each agent think and complete via SSE
- 🎮 **Instant Preview** — Games render live in a sandboxed iframe
- ⬇️ **Download** — Save your game as a standalone HTML file
- 🔄 **Remix** — Modify and regenerate games with a single click
- ⛶ **Fullscreen** — Play your game in immersive fullscreen mode
- 🌙 **Premium UI** — Dark mode with glassmorphism, gradients, and micro-animations

---

## 📄 License

MIT — Built with ⚡ by NextPlay AI
