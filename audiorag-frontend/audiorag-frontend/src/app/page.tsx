"use client";
import Link from "next/link";
import { ArrowRight, Mic2, Zap, Search, MessageSquare, Users } from "lucide-react";

const FEATURES = [
  {
    icon: Mic2,
    title: "Speech Transcription",
    desc: "Word-level timestamps powered by Whisper — fast, accurate, completely local.",
    color: "#3b82f6",
  },
  {
    icon: Users,
    title: "Speaker Detection",
    desc: "Automatically identify who said what using pyannote speaker segmentation.",
    color: "#10b981",
  },
  {
    icon: Search,
    title: "Semantic Search",
    desc: "Find any moment in your audio by meaning, not just keywords, via pgvector.",
    color: "#8b5cf6",
  },
  {
    icon: MessageSquare,
    title: "AI Chat",
    desc: "Ask natural language questions and get answers grounded in your transcript.",
    color: "#f59e0b",
  },
];

function WaveformBg() {
  const bars = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div style={{
      position: "absolute",
      bottom: 0, left: 0, right: 0,
      height: "200px",
      display: "flex",
      alignItems: "flex-end",
      gap: "4px",
      padding: "0 48px",
      opacity: 0.12,
      pointerEvents: "none",
    }}>
      {bars.map((i) => (
        <div
          key={i}
          style={{
            flex: 1,
            background: "linear-gradient(to top, #3b82f6, #06b6d4)",
            borderRadius: "3px 3px 0 0",
            height: `${20 + Math.sin(i * 0.4) * 40 + Math.random() * 30}%`,
            animation: `wave ${1 + Math.random()}s ease-in-out ${i * 0.05}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      {/* ambient gradient */}
      <div style={{
        position: "absolute",
        top: -200, left: "20%",
        width: 600, height: 600,
        background: "radial-gradient(ellipse, rgba(59,130,246,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute",
        top: 100, right: "10%",
        width: 400, height: 400,
        background: "radial-gradient(ellipse, rgba(6,182,212,0.08) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Hero */}
      <section style={{ padding: "80px 48px 60px", position: "relative" }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          background: "rgba(59,130,246,0.1)",
          border: "1px solid rgba(59,130,246,0.2)",
          borderRadius: 100,
          padding: "6px 14px",
          marginBottom: 28,
          animation: "fadeUp 0.5s ease forwards",
        }}>
          <Zap size={12} color="#60a5fa" />
          <span style={{ fontSize: 12, color: "#60a5fa", fontWeight: 600, letterSpacing: "0.06em" }}>
            POWERED BY WHISPER + PGVECTOR
          </span>
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(48px, 7vw, 80px)",
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: "-0.04em",
          marginBottom: 24,
          animation: "fadeUp 0.5s 0.1s ease both",
        }}>
          Talk to your
          <br />
          <span style={{
            background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            audio files.
          </span>
        </h1>

        <p style={{
          fontSize: 18,
          color: "var(--text-secondary)",
          maxWidth: 520,
          lineHeight: 1.7,
          marginBottom: 40,
          animation: "fadeUp 0.5s 0.2s ease both",
        }}>
          Upload any recording. AudioRAG transcribes it, identifies every speaker, and lets you ask questions — getting answers with exact timestamps and speaker attribution.
        </p>

        <div style={{
          display: "flex",
          gap: 12,
          animation: "fadeUp 0.5s 0.3s ease both",
        }}>
          <Link href="/upload" style={{ textDecoration: "none" }}>
            <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, padding: "12px 28px" }}>
              Start for free
              <ArrowRight size={16} />
            </button>
          </Link>
          <Link href="/history" style={{ textDecoration: "none" }}>
            <button className="btn-ghost" style={{ fontSize: 15, padding: "12px 28px" }}>
              View history
            </button>
          </Link>
        </div>

        <WaveformBg />
      </section>

      {/* Stats bar */}
      <div style={{
        margin: "0 48px",
        padding: "20px 32px",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        display: "flex",
        gap: 48,
        animation: "fadeUp 0.5s 0.4s ease both",
      }}>
        {[
          { label: "Transcription Engine", value: "faster-whisper" },
          { label: "Speaker Detection", value: "pyannote.audio" },
          { label: "Vector Database", value: "pgvector" },
          { label: "Processing", value: "100% Local" },
        ].map(({ label, value }) => (
          <div key={label}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
              {label}
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Features */}
      <section style={{ padding: "60px 48px" }}>
        <div style={{
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--text-muted)",
          marginBottom: 40,
        }}>
          Capabilities
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 16,
        }}>
          {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
            <div
              key={title}
              className="glass"
              style={{
                padding: "28px",
                animation: `fadeUp 0.5s ${0.1 * i + 0.5}s ease both`,
                transition: "all 0.2s",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = `${color}33`;
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
              }}
            >
              <div style={{
                width: 40, height: 40,
                background: `${color}18`,
                border: `1px solid ${color}30`,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}>
                <Icon size={18} color={color} />
              </div>
              <h3 style={{
                fontFamily: "var(--font-display)",
                fontSize: 16,
                fontWeight: 700,
                marginBottom: 8,
                color: "var(--text-primary)",
              }}>
                {title}
              </h3>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA strip */}
      <section style={{ padding: "0 48px 80px" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(59,130,246,0.12), rgba(6,182,212,0.08))",
          border: "1px solid rgba(59,130,246,0.2)",
          borderRadius: 16,
          padding: "40px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              Ready to try it?
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              Upload your first audio file and start asking questions in seconds.
            </p>
          </div>
          <Link href="/upload" style={{ textDecoration: "none", flexShrink: 0 }}>
            <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 28px" }}>
              Upload audio
              <ArrowRight size={15} />
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
