"use client";

import { useState, useRef, useEffect } from "react";

// ── HELPERS ────────────────────────────────────────────────────────────────

async function fetchChat(messages) {
  // Calls our secure Next.js API route — API key never exposed to browser
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Request failed");
  }
  const data = await res.json();
  return data.result;
}

function confidenceColor(score) {
  if (score >= 85) return "#4ade80";
  if (score >= 60) return "#facc15";
  return "#f87171";
}

const categoryColors = {
  Science: "#3b82f6", History: "#f59e0b", Geography: "#10b981",
  Technology: "#8b5cf6", Math: "#ec4899", Literature: "#f97316",
  Culture: "#06b6d4", Sports: "#84cc16", Arts: "#e11d48", General: "#6b7280",
};

const SUGGESTED = [
  "How do black holes form?",
  "Why is the sky blue?",
  "Who built the Great Wall of China?",
  "What is quantum entanglement?",
  "How does DNA store information?",
  "Why do we dream?",
];

// ── SUB-COMPONENTS ─────────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "12px 0" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: "50%", background: "#7c6fff",
          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

function CategoryBadge({ category }) {
  const color = categoryColors[category] || "#6b7280";
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
      textTransform: "uppercase", padding: "3px 10px", borderRadius: 20,
      background: color + "22", color, border: `1px solid ${color}44`,
      fontFamily: "'DM Mono', monospace",
    }}>{category}</span>
  );
}

function NovaLogo() {
  return (
    <div style={{ position: "relative", width: 40, height: 40 }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "50%",
        background: "linear-gradient(135deg, #7c6fff, #b06fff)",
        animation: "pulse-ring 2s ease-out infinite",
      }} />
      <div style={{
        position: "relative", width: 40, height: 40, borderRadius: "50%",
        background: "linear-gradient(135deg, #7c6fff, #b06fff)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
      }}>✦</div>
    </div>
  );
}

// ── MAIN COMPONENT ─────────────────────────────────────────────────────────

export default function ChatBot() {
  const [history, setHistory]   = useState([]);   // API message history
  const [messages, setMessages] = useState([]);   // UI messages
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);

    const userApiMsg = { role: "user", content: trimmed };
    const newHistory = [...history, userApiMsg];

    setMessages((prev) => [...prev, { type: "user", text: trimmed }]);
    setHistory(newHistory);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const result = await fetchChat(newHistory);
      setHistory((prev) => [
        ...prev,
        { role: "assistant", content: JSON.stringify(result) },
      ]);
      setMessages((prev) => [...prev, { type: "assistant", data: result }]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleInput(e) {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  }

  // ── RENDER ───────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0f",
      display: "flex", flexDirection: "column", alignItems: "center",
      backgroundImage: "radial-gradient(ellipse 80% 50% at 50% -20%, #1a1040 0%, transparent 60%)",
    }}>

      {/* HEADER */}
      <div style={{
        width: "100%", maxWidth: 740, padding: "32px 24px 0",
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <NovaLogo />
            <h1 style={{
              fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800,
              letterSpacing: "-0.03em",
              background: "linear-gradient(135deg, #e2e0ff 30%, #9b8fff)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>NOVA</h1>
          </div>
          <p style={{ fontSize: 13, color: "#5a5680", fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em" }}>
            GENERAL KNOWLEDGE · ALL DOMAINS
          </p>
        </div>

        {messages.length > 0 && (
          <button
            onClick={() => { setMessages([]); setHistory([]); setError(null); }}
            style={{
              background: "transparent", border: "1px solid #2a2840",
              color: "#5a5680", fontSize: 12, padding: "6px 14px",
              borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono', monospace",
              letterSpacing: "0.05em", transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.target.style.borderColor = "#7c6fff55"; e.target.style.color = "#9b8fff"; }}
            onMouseLeave={e => { e.target.style.borderColor = "#2a2840"; e.target.style.color = "#5a5680"; }}
          >CLEAR</button>
        )}
      </div>

      {/* CHAT AREA */}
      <div style={{
        width: "100%", maxWidth: 740, flex: 1,
        padding: "24px 24px 0", display: "flex", flexDirection: "column", gap: 20,
        overflowY: "auto",
      }}>

        {/* Welcome */}
        {messages.length === 0 && !loading && (
          <div style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            textAlign: "center", padding: "60px 0", gap: 32,
            animation: "fadeUp 0.6s ease both",
          }}>
            <div>
              <h2 style={{
                fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800,
                lineHeight: 1.1, marginBottom: 12, letterSpacing: "-0.03em",
                background: "linear-gradient(135deg, #e2e0ff, #9b8fff 60%, #7c6fff)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              }}>What do you want<br />to know today?</h2>
              <p style={{ color: "#5a5680", fontSize: 15, maxWidth: 380, lineHeight: 1.6 }}>
                Ask me anything — science, history, math, culture, technology, or whatever's on your mind.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", maxWidth: 540 }}>
              {SUGGESTED.map((q) => (
                <button key={q} onClick={() => sendMessage(q)} style={{
                  background: "#13111f", border: "1px solid #2a2840",
                  color: "#9b8fff", fontSize: 13, padding: "9px 18px",
                  borderRadius: 24, cursor: "pointer", transition: "all 0.2s",
                  fontFamily: "'DM Sans', sans-serif",
                }}
                  onMouseEnter={e => { e.target.style.background = "#1e1a35"; e.target.style.borderColor = "#7c6fff66"; }}
                  onMouseLeave={e => { e.target.style.background = "#13111f"; e.target.style.borderColor = "#2a2840"; }}
                >{q}</button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <div key={i} className="animate-fadeUp">

            {/* User */}
            {msg.type === "user" && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{
                  maxWidth: "75%",
                  background: "linear-gradient(135deg, #4c3fff, #7c6fff)",
                  borderRadius: "18px 18px 4px 18px", padding: "12px 18px",
                  fontSize: 15, lineHeight: 1.6, color: "#fff",
                  boxShadow: "0 4px 20px #7c6fff33",
                }}>{msg.text}</div>
              </div>
            )}

            {/* Assistant */}
            {msg.type === "assistant" && msg.data && (
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{
                  width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                  background: "linear-gradient(135deg, #7c6fff, #b06fff)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, marginTop: 2,
                }}>✦</div>

                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                  {/* Meta row */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <CategoryBadge category={msg.data.category || "General"} />
                    <div style={{
                      display: "flex", alignItems: "center", gap: 5,
                      fontSize: 12, fontFamily: "'DM Mono', monospace",
                      color: confidenceColor(msg.data.confidence ?? 80),
                    }}>
                      <div style={{
                        width: 6, height: 6, borderRadius: "50%",
                        background: confidenceColor(msg.data.confidence ?? 80),
                      }} />
                      {msg.data.confidence ?? 80}% confidence
                    </div>
                  </div>

                  {/* Answer */}
                  <div style={{
                    background: "#13111f", border: "1px solid #1e1a35",
                    borderRadius: "4px 18px 18px 18px", padding: "16px 20px",
                    fontSize: 15, lineHeight: 1.75, color: "#d4d0ff",
                    whiteSpace: "pre-wrap",
                  }}>{msg.data.answer}</div>

                  {/* Fun fact */}
                  {msg.data.fun_fact && (
                    <div style={{
                      background: "#0e1a2e", border: "1px solid #1e3a5f",
                      borderRadius: 12, padding: "10px 16px",
                      fontSize: 13, color: "#7ab8f5", lineHeight: 1.6,
                      display: "flex", gap: 8, alignItems: "flex-start",
                    }}>
                      <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>💡</span>
                      <span><strong style={{ color: "#93c5fd" }}>Fun fact:</strong> {msg.data.fun_fact}</span>
                    </div>
                  )}

                  {/* Follow-up suggestions */}
                  {msg.data.follow_ups?.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <p style={{ fontSize: 11, color: "#3d3860", fontFamily: "'DM Mono', monospace", letterSpacing: "0.06em" }}>
                        FOLLOW-UP QUESTIONS
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {msg.data.follow_ups.map((q, qi) => (
                          <button key={qi} onClick={() => sendMessage(q)} style={{
                            background: "#0d0b1a", border: "1px solid #2a2840",
                            color: "#7c6fff", fontSize: 12, padding: "6px 14px",
                            borderRadius: 20, cursor: "pointer", transition: "all 0.2s",
                            fontFamily: "'DM Sans', sans-serif",
                          }}
                            onMouseEnter={e => { e.target.style.background = "#1a1640"; e.target.style.borderColor = "#7c6fff88"; }}
                            onMouseLeave={e => { e.target.style.background = "#0d0b1a"; e.target.style.borderColor = "#2a2840"; }}
                          >→ {q}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: "linear-gradient(135deg, #7c6fff, #b06fff)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
            }}>✦</div>
            <TypingDots />
          </div>
        )}

        {error && (
          <div style={{
            background: "#2a0f0f", border: "1px solid #5a1a1a",
            borderRadius: 12, padding: "12px 18px", color: "#f87171", fontSize: 14,
          }}>{error}</div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* INPUT */}
      <div style={{
        width: "100%", maxWidth: 740, padding: "20px 24px 32px",
        position: "sticky", bottom: 0,
        background: "linear-gradient(to top, #0a0a0f 60%, transparent)",
      }}>
        <div style={{
          display: "flex", gap: 12, alignItems: "flex-end",
          background: "#13111f", border: "1px solid #2a2840",
          borderRadius: 24, padding: "12px 16px",
          boxShadow: "0 0 40px #7c6fff0d", transition: "border-color 0.2s",
        }}
          onFocusCapture={e => e.currentTarget.style.borderColor = "#4c3fff66"}
          onBlurCapture={e => e.currentTarget.style.borderColor = "#2a2840"}
        >
          <textarea
            ref={(el) => { inputRef.current = el; textareaRef.current = el; }}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKey}
            placeholder="Ask anything…"
            rows={1}
            style={{
              flex: 1, background: "transparent", border: "none",
              color: "#e2e0ff", fontSize: 15, lineHeight: 1.6,
              resize: "none", fontFamily: "'DM Sans', sans-serif",
              maxHeight: 120, overflowY: "auto", caretColor: "#7c6fff",
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            style={{
              width: 38, height: 38, borderRadius: "50%", border: "none",
              background: input.trim() && !loading
                ? "linear-gradient(135deg, #4c3fff, #7c6fff)" : "#1e1a35",
              color: input.trim() && !loading ? "#fff" : "#3d3860",
              cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0, transition: "all 0.2s",
              boxShadow: input.trim() && !loading ? "0 2px 12px #7c6fff44" : "none",
            }}
          >↑</button>
        </div>
        <p style={{
          textAlign: "center", fontSize: 11, color: "#2a2840",
          marginTop: 10, fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em",
        }}>
          POWERED BY CLAUDE · SECURE API · MULTI-TURN MEMORY
        </p>
      </div>
    </div>
  );
}
