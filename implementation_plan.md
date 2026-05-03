# GameForge AI — Implementation Plan

Transform any game idea described in plain English into a fully playable HTML5 browser game using 4 specialized AI agents, powered by Groq (Llama 3.3 70B) with Gemini as fallback.

## User Review Required

> [!IMPORTANT]
> **API Keys Required**: You will need to provide:
> 1. **Groq API Key** — Get one free at [console.groq.com](https://console.groq.com)
> 2. **Google Gemini API Key** (fallback) — Get one free at [aistudio.google.com](https://aistudio.google.com)
> 
> These will be stored in a `.env.local` file that is never committed to version control.

> [!WARNING]
> **Rate Limits**: Groq's free tier has rate limits (~30 RPM for Llama 3.3 70B). The 4-agent pipeline makes 4 sequential API calls per game generation. Consider adding rate limit handling and retry logic.

## Open Questions

1. **Do you have Groq and Gemini API keys ready?** — I'll create a `.env.local` template for you to fill in.
2. **Preferred port?** — Default will be `3000` for the Next.js dev server.
3. **Any specific game types you'd like to showcase?** — I'll include 6 curated example prompts (platformer, puzzle, space shooter, RPG, racing, tower defense).

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                  Next.js Frontend                │
│  ┌───────────┐ ┌──────────┐ ┌────────────────┐  │
│  │  Landing   │ │  Forge   │ │  Live Preview  │  │
│  │  Hero Page │ │  Studio  │ │  (iframe)      │  │
│  └───────────┘ └──────────┘ └────────────────┘  │
│         Cyberpunk Design System + Animations     │
└───────────────────┬─────────────────────────────┘
                    │ API Routes
┌───────────────────▼─────────────────────────────┐
│              /api/generate (POST)                 │
│  ┌──────────────────────────────────────────┐    │
│  │  Agent Pipeline (Sequential + Streaming)  │    │
│  │                                           │    │
│  │  1. 🏗️ Concept Architect                  │    │
│  │     → Game mechanics, rules, entities     │    │
│  │                                           │    │
│  │  2. 🎨 Pixel Weaver                       │    │
│  │     → Visual style, colors, art direction │    │
│  │                                           │    │
│  │  3. 💻 Code Conjurer                      │    │
│  │     → Full HTML5/Canvas game code         │    │
│  │                                           │    │
│  │  4. 🐛 Bug Slayer                         │    │
│  │     → Debug, polish, final playable code  │    │
│  └──────────────────────────────────────────┘    │
│                                                   │
│  Primary: Groq (llama-3.3-70b-versatile)         │
│  Fallback: Gemini (gemini-2.0-flash)             │
└───────────────────────────────────────────────────┘
```

---

## Proposed Changes

### 1. Project Scaffolding

#### [NEW] `C:\Users\srina\.gemini\antigravity\scratch\gameforge-ai\`

Initialize a Next.js app with:
```bash
npx -y create-next-app@latest ./ --typescript --no-tailwind --eslint --app --src-dir --import-alias "@/*"
```

Key config:
- **TypeScript** for type safety
- **No Tailwind** — custom cyberpunk CSS design system
- **App Router** for modern Next.js patterns
- **`src/` directory** for clean project structure

---

### 2. Design System — Cyberpunk Theme

#### [NEW] `src/app/globals.css`

A comprehensive cyberpunk design system featuring:

| Token | Value | Purpose |
|-------|-------|---------|
| `--neon-cyan` | `#00f0ff` | Primary accent, buttons, links |
| `--neon-magenta` | `#ff00aa` | Secondary accent, highlights |
| `--neon-purple` | `#b347ea` | Tertiary, gradients |
| `--neon-green` | `#39ff14` | Success states, agent completion |
| `--neon-yellow` | `#ffe600` | Warning, loading states |
| `--bg-deep` | `#0a0a0f` | Page background |
| `--bg-card` | `rgba(15,15,25,0.85)` | Card/panel backgrounds |
| `--glass` | `backdrop-filter: blur(16px)` | Glassmorphism effect |

CSS features:
- Custom `@font-face` with **Orbitron** (headings) + **JetBrains Mono** (code/body)
- Neon glow keyframe animations (`@keyframes neonPulse`, `@keyframes scanline`)
- Glassmorphism card system with animated borders
- Grid pattern background with subtle scanline overlay
- Agent-specific color coding (cyan, magenta, green, yellow for each agent)
- Responsive breakpoints (mobile → desktop)
- Custom scrollbar styling

---

### 3. API Route — AI Agent Pipeline

#### [NEW] `src/app/api/generate/route.ts`

**POST endpoint** that orchestrates the 4-agent pipeline:

```typescript
// Request body
{ prompt: string; existingCode?: string }

// Response: Server-Sent Events (SSE) stream
// Each event:
{ agent: string; status: "thinking" | "complete"; content: string }
```

**Agent Pipeline Logic:**

1. **Concept Architect** — System prompt instructs it to design game mechanics, entities, scoring, win/lose conditions, controls. Outputs a structured game design document.

2. **Pixel Weaver** — Receives the concept. Designs visual style: color palette, entity shapes/sprites (using Canvas drawing), animations, UI layout, fonts. Outputs a visual specification.

3. **Code Conjurer** — Receives concept + visual spec. Generates a **single, complete, self-contained HTML file** with embedded CSS and JavaScript. Uses HTML5 Canvas. Must include: game loop, input handling, collision detection, scoring, game states (menu, playing, game over).

4. **Bug Slayer** — Receives the full HTML code. Reviews for bugs, missing features, edge cases, performance issues. Outputs the **final polished HTML code** ready to play.

**Provider Logic:**
```typescript
async function callAI(messages, provider = "groq") {
  try {
    // Try Groq first (llama-3.3-70b-versatile)
    return await groqCall(messages);
  } catch (error) {
    // Fallback to Gemini (gemini-2.0-flash)
    return await geminiCall(messages);
  }
}
```

#### [NEW] `src/lib/agents.ts`

Agent system prompts and configuration:
- Each agent has a carefully crafted system prompt
- Token limits configured per agent (Concept: 2K, Pixel: 2K, Code: 16K, Bug: 16K)
- Temperature settings (Concept: 0.8, Pixel: 0.7, Code: 0.3, Bug: 0.2)

#### [NEW] `src/lib/providers.ts`

API provider abstraction:
- `groqProvider` — calls `https://api.groq.com/openai/v1/chat/completions` with `llama-3.3-70b-versatile`
- `geminiProvider` — calls `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`
- Automatic fallback with error logging
- Response normalization

---

### 4. Frontend Pages & Components

#### [NEW] `src/app/page.tsx` — Landing Page

A stunning cyberpunk landing page with:
- **Hero section**: Animated title with neon glow, tagline, CTA button
- **Feature cards**: 4 agent cards with hover animations
- **How it Works**: 3-step visual flow
- **Example prompts**: 6 clickable game idea cards
- **Footer**: Built with badge, links

#### [NEW] `src/app/forge/page.tsx` — Forge Studio (Main App)

The core game creation interface:
- **Left Panel**: Prompt input (textarea + submit), agent pipeline progress display
- **Right Panel**: Live game preview (sandboxed iframe), action bar (fullscreen, download, remix)
- **Agent Status Cards**: Real-time progress with animated indicators
- **Remix Mode**: Edit prompt with existing game context for iteration

#### [NEW] `src/components/AgentCard.tsx`

Reusable agent status component:
- Icon + name + role description
- Status states: idle → thinking (animated) → complete (green glow)
- Expandable to show agent output
- Unique color per agent

#### [NEW] `src/components/GamePreview.tsx`

Sandboxed iframe game renderer:
- `srcdoc` attribute for inline HTML rendering
- Fullscreen API integration
- Loading skeleton while generating
- Error boundary for malformed game code

#### [NEW] `src/components/Navbar.tsx`

Top navigation bar:
- GameForge AI logo with animated glow
- Navigation links
- GitHub link

#### [NEW] `src/components/PromptInput.tsx`

Game idea input component:
- Auto-resizing textarea with character count
- Example prompt suggestions as clickable chips
- Submit button with loading state
- Remix mode indicator

#### [NEW] `src/components/ParticleBackground.tsx`

Animated canvas background:
- Floating particles with connecting lines
- Cyan/magenta color scheme
- Performance-optimized with requestAnimationFrame

---

### 5. Type Definitions

#### [NEW] `src/types/index.ts`

```typescript
type AgentName = "concept-architect" | "pixel-weaver" | "code-conjurer" | "bug-slayer";
type AgentStatus = "idle" | "thinking" | "complete" | "error";

interface AgentState {
  name: AgentName;
  displayName: string;
  icon: string;
  status: AgentStatus;
  output: string;
  color: string;
}

interface GenerateRequest {
  prompt: string;
  existingCode?: string;
}

interface StreamEvent {
  agent: AgentName;
  status: AgentStatus;
  content: string;
}
```

---

### 6. Environment Configuration

#### [NEW] `.env.local`

```
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

#### [MODIFY] `.gitignore`

Ensure `.env.local` is listed (Next.js default already includes this).

---

## File Structure Summary

```
gameforge-ai/
├── .env.local                    # API keys (not committed)
├── next.config.ts
├── package.json
├── tsconfig.json
└── src/
    ├── app/
    │   ├── globals.css           # Cyberpunk design system
    │   ├── layout.tsx            # Root layout with fonts
    │   ├── page.tsx              # Landing page
    │   ├── forge/
    │   │   └── page.tsx          # Game creation studio
    │   └── api/
    │       └── generate/
    │           └── route.ts      # AI agent pipeline API
    ├── components/
    │   ├── Navbar.tsx
    │   ├── AgentCard.tsx
    │   ├── GamePreview.tsx
    │   ├── PromptInput.tsx
    │   └── ParticleBackground.tsx
    ├── lib/
    │   ├── agents.ts             # Agent prompts & config
    │   └── providers.ts          # Groq + Gemini API calls
    └── types/
        └── index.ts              # TypeScript interfaces
```

---

## Verification Plan

### Automated Tests
1. `npm run build` — Verify no TypeScript/build errors
2. `npm run dev` — Start dev server, verify pages load

### Manual Verification (Browser)
1. **Landing page**: Verify cyberpunk aesthetics, animations, responsive layout
2. **Navigation**: Click "Start Forging" → navigate to `/forge`
3. **Game generation**: Enter a simple prompt (e.g., "a simple pong game"), verify:
   - All 4 agents show progress sequentially
   - Game renders in the iframe
   - Fullscreen button works
   - Download produces a valid `.html` file
4. **Remix**: Modify prompt with existing game, verify updated game
5. **Fallback**: Test with invalid Groq key to verify Gemini fallback
6. **Mobile**: Verify responsive layout on mobile viewport

---

## Estimated Timeline

| Phase | Time |
|-------|------|
| Project scaffolding | 2 min |
| Design system (CSS) | 5 min |
| API route + agents | 10 min |
| Frontend components | 15 min |
| Integration + testing | 5 min |
| **Total** | **~37 min** |
