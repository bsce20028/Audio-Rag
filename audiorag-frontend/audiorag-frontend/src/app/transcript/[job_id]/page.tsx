"use client";
import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Send, Loader2, MessageSquare, User, Bot, ChevronDown } from "lucide-react";
import { getTranscript, streamChat } from "@/lib/api";
import { TranscriptSegment, ChatMessage } from "@/types";
import { getSpeakerColor, formatTime, SUGGESTED_QUESTIONS } from "@/lib/constants";

function SpeakerBadge({ speaker }: { speaker: string }) {
  const c = getSpeakerColor(speaker);
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "3px 10px",
      borderRadius: 100,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: "0.04em",
      background: c.bg,
      color: c.text,
      border: `1px solid ${c.border}`,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.dot, display: "inline-block" }} />
      {speaker}
    </span>
  );
}

function SegmentCard({ seg, index }: { seg: TranscriptSegment; index: number }) {
  const c = getSpeakerColor(seg.speaker);
  return (
    <div
      className="segment-card"
      style={{
        animationDelay: `${index * 0.04}s`,
        borderLeft: `3px solid ${c.dot}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <SpeakerBadge speaker={seg.speaker} />
        <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>
          {formatTime(seg.start)} – {formatTime(seg.end)}
        </span>
      </div>
      <p style={{ fontSize: 14, color: "var(--text-primary)", lineHeight: 1.7 }}>{seg.text}</p>
    </div>
  );
}

export default function TranscriptPage({ params }: { params: { job_id: string } }) {
  const { job_id } = params;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: segments, isLoading } = useQuery<TranscriptSegment[]>({
    queryKey: ["transcript", job_id],
    queryFn: () => getTranscript(job_id),
  });

  const speakers = segments ? [...new Set(segments.map((s) => s.speaker))] : [];
  const filtered = activeSpeaker ? segments?.filter((s) => s.speaker === activeSpeaker) : segments;

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async (question?: string) => {
    const q = question || input.trim();
    if (!q || streaming) return;
    setInput("");

    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: q, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);

    const assistantId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "", timestamp: new Date() }]);
    setStreaming(true);

    try {
      for await (const chunk of streamChat(job_id, q)) {
        setMessages((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, content: m.content + chunk } : m)
        );
      }
    } catch (e) {
      setMessages((prev) =>
        prev.map((m) => m.id === assistantId ? { ...m, content: "Sorry, something went wrong. Please try again." } : m)
      );
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Left — Transcript */}
      <div style={{ width: "48%", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "24px 24px 0", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div className="page-hero-eyebrow" style={{ marginBottom: 4 }}>Transcript</div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>
                {segments ? `${segments.length} segments` : "Loading..."}
              </h2>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace" }}>
              {job_id.slice(0, 12)}...
            </div>
          </div>

          {/* Speaker filter */}
          {speakers.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
              <button
                onClick={() => setActiveSpeaker(null)}
                style={{
                  padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  background: !activeSpeaker ? "rgba(255,255,255,0.08)" : "transparent",
                  border: `1px solid ${!activeSpeaker ? "var(--border-bright)" : "var(--border)"}`,
                  color: !activeSpeaker ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                All
              </button>
              {speakers.map((sp) => {
                const c = getSpeakerColor(sp);
                return (
                  <button
                    key={sp}
                    onClick={() => setActiveSpeaker(activeSpeaker === sp ? null : sp)}
                    style={{
                      padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 700, cursor: "pointer",
                      background: activeSpeaker === sp ? c.bg : "transparent",
                      border: `1px solid ${activeSpeaker === sp ? c.border : "var(--border)"}`,
                      color: activeSpeaker === sp ? c.text : "var(--text-muted)",
                    }}
                  >
                    {sp}
                  </button>
                );
              })}
            </div>
          )}
          <div style={{ height: 1, background: "var(--border)", margin: "0 -24px" }} />
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ padding: 16, borderRadius: 10, border: "1px solid var(--border)" }}>
                <div className="skeleton" style={{ height: 12, width: 120, marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 12, width: "90%", marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 12, width: "70%" }} />
              </div>
            ))
          ) : filtered?.map((seg, i) => (
            <SegmentCard key={i} seg={seg} index={i} />
          ))}
        </div>
      </div>

      {/* Right — Chat */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "24px 24px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div className="page-hero-eyebrow" style={{ marginBottom: 4 }}>AI Chat</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>
            Ask anything
          </h2>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          {messages.length === 0 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", animation: "fadeIn 0.4s ease both" }}>
              <div style={{ width: 56, height: 56, background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, animation: "float 3s ease-in-out infinite" }}>
                <MessageSquare size={24} color="#60a5fa" />
              </div>
              <p style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700, marginBottom: 6, textAlign: "center" }}>
                Ask a question
              </p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center", marginBottom: 28, maxWidth: 280 }}>
                Get answers grounded in the transcript with speaker and timestamp citations.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    style={{
                      padding: "10px 14px",
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      color: "var(--text-secondary)",
                      fontSize: 13,
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                display: "flex",
                gap: 10,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                animation: "fadeUp 0.3s ease both",
              }}
            >
              <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: msg.role === "user" ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${msg.role === "user" ? "rgba(59,130,246,0.3)" : "var(--border)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {msg.role === "user" ? <User size={14} color="#60a5fa" /> : <Bot size={14} color="var(--text-secondary)" />}
              </div>
              <div
                className="chat-bubble"
                style={{
                  background: msg.role === "user" ? "var(--accent)" : "var(--bg-elevated)",
                  border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
                  color: msg.role === "user" ? "#fff" : "var(--text-primary)",
                  borderBottomRightRadius: msg.role === "user" ? 4 : 16,
                  borderBottomLeftRadius: msg.role === "assistant" ? 4 : 16,
                  maxWidth: "75%",
                  alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.content || (streaming && msg.role === "assistant" ? (
                  <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-muted)", animation: "wave 0.8s 0s ease-in-out infinite" }} />
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-muted)", animation: "wave 0.8s 0.15s ease-in-out infinite" }} />
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-muted)", animation: "wave 0.8s 0.3s ease-in-out infinite" }} />
                  </span>
                ) : "")}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <textarea
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about the transcript..."
            rows={1}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          />
          <button
            className="btn-primary"
            onClick={() => sendMessage()}
            disabled={!input.trim() || streaming}
            style={{ padding: "12px 16px", flexShrink: 0, opacity: !input.trim() || streaming ? 0.5 : 1 }}
          >
            {streaming ? <Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
