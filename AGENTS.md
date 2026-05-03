<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# 🤖 NextPlay AI — Agent Documentation

NextPlay AI uses a **multi-agent pipeline** to transform plain-English game descriptions into fully playable HTML5 Canvas games. Each agent is a specialized AI persona with a unique system prompt, creativity level, and token budget.

---

## Pipeline Overview

```
User Prompt
     │
     ▼
┌─────────────────────┐
│  🏗️ Concept Architect │──→ Game design document
└─────────┬───────────┘
          │ (25s cooldown)
          ▼
┌─────────────────────┐
│  🎨 Pixel Weaver     │──→ Visual specification
└─────────┬───────────┘
          │ (25s cooldown)
          ▼
┌─────────────────────┐
│  💻 Code Conjurer    │──→ Complete HTML5 game
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  🐛 Bug Slayer       │──→ Polished, bug-free game (reserved)
└─────────────────────┘
```

Each agent's output is **chained as input** to the next agent. The pipeline streams progress to the UI via Server-Sent Events (SSE), so users see real-time status updates.

---

## Agent 1: 🏗️ Concept Architect

| Property | Value |
|----------|-------|
| **Internal Name** | `concept-architect` |
| **Color** | `#00f0ff` (Cyan) |
| **Temperature** | `0.8` — High creativity for diverse game designs |
| **Max Tokens** | `800` |
| **File** | `src/lib/agents.ts` |

### Purpose
The Concept Architect is a **game design expert**. It takes the user's raw, unstructured game idea and transforms it into a structured game design document.

### System Prompt
```
You are a game design expert. Take the user's game idea and create a concise game 
design: title, genre, mechanics, entities, controls (arrow keys + space), states 
(menu/play/gameover), scoring. Keep it brief. No code.
```

### What It Outputs
- **Title & Genre** — e.g., "Neon Blaster — Top-Down Space Shooter"
- **Core Mechanics** — movement, shooting, dodging, collecting
- **Entities** — player, enemies, obstacles, power-ups, projectiles
- **Controls** — arrow keys for movement, space for action
- **Game States** — menu screen → active gameplay → game over (with restart)
- **Scoring System** — points per enemy, combos, high score tracking
- **Win/Lose Conditions** — lives, health, time limits, level completion

### Why Temperature 0.8?
High creativity ensures **diverse, imaginative designs**. The same prompt like "space game" could produce a bullet-hell shooter, an exploration game, or a resource management sim.

---

## Agent 2: 🎨 Pixel Weaver

| Property | Value |
|----------|-------|
| **Internal Name** | `pixel-weaver` |
| **Color** | `#ff00aa` (Hot Pink) |
| **Temperature** | `0.7` — Balanced creativity for visual variety |
| **Max Tokens** | `800` |
| **File** | `src/lib/agents.ts` |

### Purpose
The Pixel Weaver is a **visual designer** specializing in Canvas 2D games. It receives the Concept Architect's game design and produces a complete visual specification — without writing any code.

### System Prompt
```
You are a visual designer for Canvas games. Given a game design, output a brief 
visual spec: colors (hex), entity shapes/sizes, background, animations. Canvas 2D 
API only, no images. Be concise.
```

### What It Outputs
- **Color Palette** — hex codes for background, player, enemies, UI, particles
- **Entity Designs** — shapes (circles, rectangles, triangles), sizes in pixels
- **Background** — gradient, star fields, grid patterns, atmospheric effects
- **Animations** — particle trails, explosion effects, pulsing, glowing
- **UI Aesthetics** — font choices, HUD layout, menu styling

### Design Constraints
- **Canvas 2D API only** — no external images, sprites, or asset files
- Everything must be drawable with primitives: `fillRect`, `arc`, `lineTo`, `beginPath`
- This ensures the final game is a **single self-contained HTML file** with zero dependencies

### Why Temperature 0.7?
Balanced creativity gives **visually interesting** results while staying coherent with the game design. Too high would produce clashing color schemes; too low would be generic.

---

## Agent 3: 💻 Code Conjurer

| Property | Value |
|----------|-------|
| **Internal Name** | `code-conjurer` |
| **Color** | `#b347ea` (Purple) |
| **Temperature** | `0.2` — Low, for precise and reliable code |
| **Max Tokens** | `4500` |
| **File** | `src/lib/agents.ts` |

### Purpose
The Code Conjurer is a **game developer**. It receives both the game design (from Concept Architect) and visual spec (from Pixel Weaver) and writes a **complete, immediately playable HTML5 game** in a single file.

### System Prompt
```
Write a COMPLETE, BUG-FREE single HTML file game with embedded CSS/JS using HTML5 
Canvas. Must be immediately playable: menu screen, gameplay, game over with restart. 
60fps requestAnimationFrame loop, smooth keyboard input (keydown/keyup), collision 
detection, scoring. Canvas 800x600, dark page background. Test all logic mentally 
before outputting. Ensure no syntax errors, no undefined variables, working state 
transitions. Make it FUN. Output ONLY raw HTML from <!DOCTYPE html> to </html>. 
No markdown, no code fences, no explanation.
```

### What It Outputs
A complete `<!DOCTYPE html>` to `</html>` file containing:
- **HTML** — Canvas element, page structure
- **CSS** — Dark background, centered canvas, styled UI
- **JavaScript** — Full game logic including:
  - `requestAnimationFrame` game loop at 60fps
  - Keyboard input handling (`keydown`/`keyup` with key state tracking)
  - Collision detection (bounding box or distance-based)
  - State machine (menu → play → game over → restart)
  - Entity management (spawning, updating, rendering, removing)
  - Scoring and HUD rendering
  - All visual effects from the Pixel Weaver's spec

### Why Temperature 0.2?
This is the **most critical agent** — it writes actual executable code. Low temperature ensures:
- ✅ Fewer syntax errors and undefined variables
- ✅ Consistent code structure and patterns
- ✅ Reliable state transitions
- ✅ Working collision detection math
- ✅ Deterministic, predictable output

### HTML Extraction
The API route includes a smart `extractHTML()` function that handles various output formats:
1. Extracts HTML from markdown code fences (` ```html ... ``` `)
2. Finds raw `<!DOCTYPE html>...</html>` blocks
3. Falls back to treating the entire output as HTML

---

## Agent 4: 🐛 Bug Slayer *(Reserved — Not Active)*

| Property | Value |
|----------|-------|
| **Internal Name** | `bug-slayer` |
| **Color** | `#39ff14` (Neon Green) |
| **Status** | Skipped on free tier |
| **File** | `src/types/index.ts` (UI definition only) |

### Purpose
The Bug Slayer would be a **QA engineer and debugger**. Its job is to review the Code Conjurer's output and fix any issues.

### What It Would Do
- Review game code for syntax errors and logic bugs
- Fix broken collision detection or unresponsive controls
- Ensure smooth state transitions (menu → play → game over → restart)
- Optimize performance (unnecessary redraws, memory leaks)
- Polish gameplay feel (speed tuning, difficulty curve)

### Why It's Skipped
The free tier of Groq has a **6,000 tokens-per-minute (TPM)** limit. Running 3 agents already takes ~50 seconds with cooldown delays. Adding a 4th agent would:
- Increase total generation time significantly
- Risk hitting rate limits more aggressively
- Require the Code Conjurer's full output as input (expensive)

The Bug Slayer will be activated when using a paid API tier.

---

## AI Providers

The agents don't call AI APIs directly — they go through a **provider abstraction layer** (`src/lib/providers.ts`) that handles model selection, failover, and rate limiting.

### Primary: Groq

| Property | Value |
|----------|-------|
| **Model** | `meta-llama/llama-4-scout-17b-16e-instruct` |
| **API** | `https://api.groq.com/openai/v1/chat/completions` |
| **Speed** | ~300-500 tokens/sec (extremely fast inference) |
| **Free Tier** | 6,000 TPM, 6,000 RPM |

### Fallback: Google Gemini

| Property | Value |
|----------|-------|
| **Model** | `gemini-2.0-flash-lite` |
| **API** | `https://generativelanguage.googleapis.com/v1beta/` |
| **Speed** | ~100-200 tokens/sec |
| **Free Tier** | 1,500 RPD, 1M TPM |

### Failover Logic
```
callAI() 
  → try callGroq()
    → if 429 error: parse retry delay, wait, retry (up to 3x)
    → if other error: fall through
  → catch: try callGemini()
    → if 429 error: parse retry delay, wait, retry (up to 3x)
    → if other error: throw final error
```

### Rate Limit Strategy
- **25-second delay** between each agent call to let the TPM window reset
- **Auto-retry** on 429 errors with parsed wait time from error response + 2s buffer
- **Max 3 retries** per API call before failing over to the next provider

---

## Configuration Files

| File | Purpose |
|------|---------|
| `src/lib/agents.ts` | Agent system prompts, temperature, token limits |
| `src/lib/providers.ts` | AI provider logic, retry, fallback |
| `src/types/index.ts` | Agent type definitions, UI state, pipeline config |
| `src/app/api/generate/route.ts` | Pipeline orchestration, SSE streaming |
| `.env.local` | API keys (GROQ_API_KEY, GEMINI_API_KEY) |
