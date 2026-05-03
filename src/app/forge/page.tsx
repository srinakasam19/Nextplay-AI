"use client";

import { useState, useRef, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { INITIAL_AGENTS, AgentState } from "@/types";

const QUICK_PROMPTS = [
  "🚀 Space shooter", "🐍 Snake game", "🧩 Puzzle platformer",
  "🏎️ Racing game", "🗡️ Dungeon RPG", "🏰 Tower defense",
];

export default function ForgePageWrapper() {
  return (
    <Suspense fallback={<div style={{ background: "#06060e", minHeight: "100vh" }} />}>
      <ForgePage />
    </Suspense>
  );
}

function ForgePage() {
  const searchParams = useSearchParams();
  const [prompt, setPrompt] = useState(searchParams.get("prompt") || "");
  const [agents, setAgents] = useState<AgentState[]>(INITIAL_AGENTS);
  const [gameCode, setGameCode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState("");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const hasAutoStarted = useRef(false);

  // Auto-start if prompt came from URL
  useEffect(() => {
    if (prompt && !hasAutoStarted.current && !isGenerating && !gameCode) {
      hasAutoStarted.current = true;
      handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = useCallback(async (remixCode?: string) => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setError("");
    setGameCode("");
    setAgents(INITIAL_AGENTS);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), existingCode: remixCode }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      if (!res.body) throw new Error("No response stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.agent === "done") {
              setGameCode(data.content);
              setIsGenerating(false);
              return;
            }
            if (data.agent === "error") {
              setError(data.content);
              setIsGenerating(false);
              return;
            }
            setAgents((prev) =>
              prev.map((a) =>
                a.name === data.agent ? { ...a, status: data.status, output: data.content } : a
              )
            );
          } catch { /* ignore parse errors */ }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, isGenerating]);

  const handleDownload = () => {
    if (!gameCode) return;
    const blob = new Blob([gameCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nextplay-game.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRemix = () => {
    if (gameCode) handleGenerate(gameCode);
  };

  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="navbar-brand">
          <span className="logo-icon">⚡</span>
          NEXTPLAY AI
        </Link>
        <div className="navbar-links">
          <Link href="/" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.88rem" }}>← Back</Link>
        </div>
      </nav>

      <div className="forge-layout">
        {/* Left Panel */}
        <div className="forge-left">
          <div className="forge-left-header">
            <h2>🎮 Game Studio</h2>
            <p>Describe your game and let AI build it</p>
          </div>

          {/* Prompt Input */}
          <div className="prompt-section">
            <textarea
              className="prompt-textarea"
              placeholder="Describe your game idea... e.g. 'A retro space shooter with neon visuals, power-ups, and boss fights'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
            />
            <div className="prompt-actions">
              <button
                className="forge-btn forge-btn-generate"
                onClick={() => handleGenerate()}
                disabled={!prompt.trim() || isGenerating}
              >
                {isGenerating ? (
                  <><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</span> Creating...</>
                ) : (
                  <>⚡ Generate Game</>
                )}
              </button>
              {gameCode && (
                <button className="forge-btn forge-btn-remix" onClick={handleRemix} disabled={isGenerating}>
                  🔄 Remix
                </button>
              )}
            </div>
          </div>

          {/* Quick Prompts */}
          {!isGenerating && !gameCode && (
            <div className="quick-prompts">
              <div className="quick-prompts-label">Quick Ideas</div>
              <div className="quick-chips">
                {QUICK_PROMPTS.map((qp) => (
                  <button key={qp} className="quick-chip" onClick={() => setPrompt(qp)}>
                    {qp}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && <div className="error-banner">⚠️ {error}</div>}

          {/* Agent Pipeline */}
          <div className="pipeline-section">
            <div className="pipeline-label">Agent Pipeline</div>
            <div className="agent-pipeline">
              {agents.map((agent, i) => (
                <div
                  key={agent.name}
                  className={`agent-card ${agent.status}`}
                  style={{ "--agent-color": agent.color, animationDelay: `${i * 0.1}s` } as React.CSSProperties}
                >
                  <span className="agent-icon-sm">{agent.icon}</span>
                  <div className="agent-info">
                    <div className="agent-name" style={{ color: agent.status !== "idle" ? agent.color : undefined }}>
                      {agent.displayName}
                    </div>
                    <div className="agent-role">{agent.role}</div>
                  </div>
                  <div className="agent-status">
                    {agent.status === "thinking" && (
                      <span className="status-thinking">
                        Working <span className="dots"><span /><span /><span /></span>
                      </span>
                    )}
                    {agent.status === "complete" && <span className="status-complete">✓ Done</span>}
                    {agent.status === "error" && <span className="status-error">✗ Error</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="forge-right">
          <div className="preview-header">
            <div className="preview-title">
              {gameCode && <span className="live-dot" />}
              {gameCode ? "Live Preview" : "Game Preview"}
            </div>
            {gameCode && (
              <div className="preview-actions">
                <button className="btn-icon" onClick={() => setIsFullscreen(true)} title="Fullscreen">
                  ⛶
                </button>
                <button className="btn-icon" onClick={handleDownload} title="Download HTML">
                  ⬇
                </button>
              </div>
            )}
          </div>

          <div className="preview-container">
            {isGenerating && !gameCode && (
              <div className="generating-overlay">
                <div className="forge-spinner" />
                <p>Agents are building your game...</p>
              </div>
            )}

            {gameCode ? (
              <iframe
                ref={iframeRef}
                className="preview-iframe"
                srcDoc={gameCode}
                sandbox="allow-scripts allow-same-origin"
                title="Game Preview"
                onLoad={() => iframeRef.current?.focus()}
                onClick={() => iframeRef.current?.focus()}
                tabIndex={0}
              />
            ) : !isGenerating ? (
              <div className="preview-placeholder">
                <div className="placeholder-icon">🎮</div>
                <h3>Your Game Awaits</h3>
                <p>Describe your game idea on the left and hit Generate. Four AI agents will collaborate to build you a playable HTML5 game in seconds.</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Fullscreen Mode */}
      {isFullscreen && gameCode && (
        <div className="fullscreen-game">
          <iframe srcDoc={gameCode} sandbox="allow-scripts allow-same-origin" title="Game Fullscreen" />
          <button className="btn btn-secondary btn-sm fullscreen-exit" onClick={() => setIsFullscreen(false)}>
            ✕ Exit Fullscreen
          </button>
        </div>
      )}
    </div>
  );
}
