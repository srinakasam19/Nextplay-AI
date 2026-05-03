import Link from "next/link";

const AGENTS = [
  { icon: "🏗️", name: "Concept Architect", color: "#00f0ff", desc: "Designs game mechanics, rules, entities, scoring systems, and win/lose conditions from your description." },
  { icon: "🎨", name: "Pixel Weaver", color: "#ff00aa", desc: "Defines the visual style — color palettes, entity designs, animations, and UI aesthetics." },
  { icon: "💻", name: "Code Conjurer", color: "#b347ea", desc: "Writes the full HTML5 Canvas game code — complete, self-contained, and immediately playable." },
  { icon: "🐛", name: "Bug Slayer", color: "#39ff14", desc: "Reviews, debugs, and polishes the code into a smooth, fun, fully playable experience." },
];

const EXAMPLES = [
  { emoji: "🚀", title: "Space Shooter", prompt: "A retro space shooter where I pilot a neon spaceship, dodge asteroids, and fight waves of alien enemies with power-ups" },
  { emoji: "🧩", title: "Puzzle Platformer", prompt: "A puzzle platformer where a tiny robot pushes boxes onto pressure plates to open doors and reach the exit" },
  { emoji: "🏎️", title: "Endless Racer", prompt: "An endless top-down racing game with traffic to dodge, speed boosts, and increasing difficulty" },
  { emoji: "🗡️", title: "Dungeon Crawler", prompt: "A simple dungeon crawler RPG with procedurally generated rooms, monsters, treasure, and a boss fight" },
  { emoji: "🐍", title: "Snake Evolved", prompt: "A modern snake game with neon visuals, power-ups that change abilities, and obstacles that appear as score increases" },
  { emoji: "🏰", title: "Tower Defense", prompt: "A tower defense game where I place different turrets to stop waves of colorful enemies walking along a path" },
];

const STEPS = [
  { num: "1", title: "Describe Your Game", desc: "Type your game idea in plain English — any genre, any style, any complexity." },
  { num: "2", title: "AI Agents Collaborate", desc: "Four specialized agents design, style, code, and polish your game in real-time." },
  { num: "3", title: "Play Instantly", desc: "Your game renders live in the browser. Download it, go fullscreen, or remix it." },
];

export default function HomePage() {
  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="navbar-brand">
          <span className="logo-icon">⚡</span>
          NEXTPLAY AI
        </Link>
        <div className="navbar-links">
          <a href="#agents">Agents</a>
          <a href="#how">How It Works</a>
          <a href="#examples">Examples</a>
          <Link href="/forge" className="nav-cta">Start Creating →</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          <span className="dot" />
          Powered by Groq &amp; Gemini AI
        </div>
        <h1>
          Imagine a Game.<br />
          <span className="gradient-text">Watch It Come Alive.</span>
        </h1>
        <p className="subtitle">
          Describe your game idea in plain English. Four AI agents collaborate in real-time
          to design, style, code, and polish a fully playable HTML5 game — in under 60 seconds.
        </p>
        <div className="hero-actions">
          <Link href="/forge" className="btn btn-primary">
            ⚡ Start Creating
          </Link>
          <a href="#how" className="btn btn-secondary">
            See How It Works
          </a>
        </div>
      </section>

      {/* Agents */}
      <section className="agents-section" id="agents">
        <h2>Four Agents. One Mission.</h2>
        <p className="section-sub">Each agent specializes in a critical phase of game creation.</p>
        <div className="agents-grid">
          {AGENTS.map((a) => (
            <div key={a.name} className="agent-landing-card" style={{ "--agent-color": a.color } as React.CSSProperties}>
              <span className="agent-icon">{a.icon}</span>
              <h3>{a.name}</h3>
              <p>{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="how-section" id="how">
        <h2>How It Works</h2>
        <div className="how-steps">
          {STEPS.map((s) => (
            <div key={s.num} className="how-step">
              <div className="step-num">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Examples */}
      <section className="examples-section" id="examples">
        <h2>Need Inspiration?</h2>
        <p className="section-sub">Click any idea to start creating instantly.</p>
        <div className="examples-grid">
          {EXAMPLES.map((e) => (
            <Link key={e.title} href={`/forge?prompt=${encodeURIComponent(e.prompt)}`} className="example-card">
              <span className="example-emoji">{e.emoji}</span>
              <h4>{e.title}</h4>
              <p>{e.prompt}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>Built with ⚡ by <a href="#">NextPlay AI</a> — Democratizing game creation for everyone.</p>
        <div className="footer-tech">
          <span className="tech-badge">Next.js</span>
          <span className="tech-badge">Groq</span>
          <span className="tech-badge">Llama 3.3 70B</span>
          <span className="tech-badge">Gemini</span>
          <span className="tech-badge">HTML5 Canvas</span>
        </div>
      </footer>
    </div>
  );
}
