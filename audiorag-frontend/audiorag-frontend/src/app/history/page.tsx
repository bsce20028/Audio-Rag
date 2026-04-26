"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock, Trash2, ArrowRight, Upload, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { HistoryItem } from "@/types";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
    DONE: { color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: <CheckCircle size={11} /> },
    FAILED: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", icon: <XCircle size={11} /> },
    PROCESSING: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: <Loader2 size={11} style={{ animation: "spin 0.8s linear infinite" }} /> },
    PENDING: { color: "#8b9cc8", bg: "rgba(139,156,200,0.12)", icon: <Clock size={11} /> },
  };
  const s = map[status] ?? map["PENDING"];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 100, fontSize: 11, fontWeight: 600, color: s.color, background: s.bg }}>
      {s.icon} {status}
    </span>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function HistoryPage() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("audiorag_history") || "[]");
    setItems(stored);
  }, []);

  const remove = (jobId: string) => {
    const updated = items.filter((i) => i.job_id !== jobId);
    setItems(updated);
    localStorage.setItem("audiorag_history", JSON.stringify(updated));
  };

  return (
    <div style={{ padding: "60px 48px", maxWidth: 800, margin: "0 auto" }}>
      <div style={{ marginBottom: 40, animation: "fadeUp 0.5s ease both" }}>
        <div className="page-hero-eyebrow">Upload History</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 10 }}>
          Your recordings
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
          {items.length} file{items.length !== 1 ? "s" : ""} uploaded
        </p>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 40px", animation: "fadeIn 0.4s ease both" }}>
          <div style={{ width: 64, height: 64, background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", animation: "float 3s ease-in-out infinite" }}>
            <Clock size={28} color="var(--text-muted)" />
          </div>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
            No uploads yet
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 28 }}>
            Upload your first audio file to get started.
          </p>
          <button className="btn-primary" onClick={() => router.push("/upload")} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Upload size={15} /> Upload audio
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, animation: "fadeUp 0.5s 0.1s ease both" }}>
          {items.map((item, i) => (
            <div
              key={item.job_id}
              className="glass"
              style={{
                padding: "20px 24px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                transition: "all 0.2s",
                animationDelay: `${i * 0.05}s`,
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-bright)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}
            >
              <div style={{ width: 40, height: 40, background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Clock size={17} color="#60a5fa" />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 700, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.filename}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {formatDate(item.uploaded_at)}
                </div>
              </div>

              <StatusBadge status={item.status} />

              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                {item.status === "DONE" && (
                  <button
                    className="btn-primary"
                    onClick={() => router.push(`/transcript/${item.job_id}`)}
                    style={{ padding: "7px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}
                  >
                    Open <ArrowRight size={12} />
                  </button>
                )}
                <button
                  className="btn-ghost"
                  onClick={() => remove(item.job_id)}
                  style={{ padding: "7px 10px", color: "var(--text-muted)" }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
