"use client";
import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Upload, FileAudio, CheckCircle, XCircle, Loader2, ArrowRight, RefreshCw } from "lucide-react";
import { uploadAudio, getJobStatus } from "@/lib/api";
import { JobStatus, PipelineStage } from "@/types";

const STAGES: { key: PipelineStage; label: string; desc: string }[] = [
  { key: "uploading", label: "Uploading", desc: "Sending audio file to server" },
  { key: "transcribing", label: "Transcribing", desc: "Whisper is converting speech to text" },
  { key: "segmenting", label: "Detecting Speakers", desc: "pyannote.audio is identifying speakers" },
  { key: "embedding", label: "Embedding", desc: "Generating semantic vectors via OpenAI" },
  { key: "done", label: "Complete", desc: "Your audio is ready to chat with" },
];

function getStageFromStatus(status: string): PipelineStage {
  if (status === "DONE") return "done";
  if (status === "FAILED") return "failed";
  if (status === "PROCESSING") return "segmenting";
  return "transcribing";
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function UploadPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStage, setCurrentStage] = useState<PipelineStage>("uploading");

  const { data: jobData } = useQuery<JobStatus>({
    queryKey: ["job", jobId],
    queryFn: () => getJobStatus(jobId!),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "DONE" || status === "FAILED" ? false : 3000;
    },
  });

  const handleFile = useCallback((f: File) => {
    setError(null);
    if (f.size > 500 * 1024 * 1024) { setError("File too large. Max 500MB."); return; }
    setFile(f);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true); setError(null); setCurrentStage("uploading");
    try {
      const res = await uploadAudio(file);
      setJobId(res.job_id);
      setCurrentStage("transcribing");
      // save to history
      const history = JSON.parse(localStorage.getItem("audiorag_history") || "[]");
      history.unshift({ job_id: res.job_id, filename: file.name, uploaded_at: new Date().toISOString(), status: "PROCESSING" });
      localStorage.setItem("audiorag_history", JSON.stringify(history.slice(0, 50)));
    } catch (e: any) {
      setError(e.message || "Upload failed"); setUploading(false);
    }
  };

  // sync stage with job status
  if (jobData?.status === "DONE" && currentStage !== "done") setCurrentStage("done");
  if (jobData?.status === "FAILED" && currentStage !== "failed") setCurrentStage("failed");

  const stageIdx = STAGES.findIndex((s) => s.key === currentStage);

  return (
    <div style={{ padding: "60px 48px", maxWidth: 720, margin: "0 auto" }}>
      <div style={{ marginBottom: 40, animation: "fadeUp 0.5s ease both" }}>
        <div className="page-hero-eyebrow">New Upload</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 10 }}>
          Upload your audio
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
          MP3, WAV, MP4, M4A, WebM, OGG — up to 500MB
        </p>
      </div>

      {!jobId ? (
        <div style={{ animation: "fadeUp 0.5s 0.1s ease both" }}>
          {/* Dropzone */}
          <div
            className={`dropzone ${dragOver ? "drag-over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept="audio/*" style={{ display: "none" }} onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

            {file ? (
              <div>
                <div style={{ width: 56, height: 56, background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <FileAudio size={24} color="#60a5fa" />
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{file.name}</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{formatBytes(file.size)}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>Click to change file</div>
              </div>
            ) : (
              <div>
                <div style={{ width: 56, height: 56, background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-bright)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", animation: "float 3s ease-in-out infinite" }}>
                  <Upload size={24} color="var(--text-secondary)" />
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 700, marginBottom: 8 }}>
                  Drop your audio file here
                </div>
                <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                  or click to browse
                </div>
                <div style={{ marginTop: 20, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                  {["MP3", "WAV", "MP4", "M4A", "WebM", "OGG"].map((f) => (
                    <span key={f} style={{ fontSize: 11, padding: "3px 10px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", borderRadius: 100, color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.04em" }}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div style={{ marginTop: 12, padding: "12px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, fontSize: 13, color: "#f87171" }}>
              {error}
            </div>
          )}

          <button
            className="btn-primary"
            disabled={!file || uploading}
            onClick={handleSubmit}
            style={{ marginTop: 20, width: "100%", padding: "14px", fontSize: 15, opacity: !file ? 0.5 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            {uploading ? <><Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} /> Processing...</> : <><Upload size={16} /> Upload & Process</>}
          </button>
        </div>
      ) : (
        /* Processing pipeline */
        <div style={{ animation: "fadeIn 0.4s ease both" }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                {file?.name}
              </span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Job: {jobId.slice(0, 8)}...
              </span>
            </div>
            <div style={{ height: 4, background: "var(--bg-elevated)", borderRadius: 2, overflow: "hidden" }}>
              <div style={{
                height: "100%",
                background: "linear-gradient(90deg, var(--accent), var(--accent-cyan))",
                borderRadius: 2,
                width: currentStage === "done" ? "100%" : currentStage === "failed" ? "100%" : `${(stageIdx / (STAGES.length - 1)) * 100}%`,
                transition: "width 0.6s ease",
                boxShadow: "0 0 12px rgba(59,130,246,0.5)",
              }} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {STAGES.map((stage, i) => {
              const isDone = currentStage === "done" || i < stageIdx;
              const isActive = stage.key === currentStage && currentStage !== "done";
              const isFailed = currentStage === "failed" && i === stageIdx;

              return (
                <div
                  key={stage.key}
                  className={`pipeline-step ${isActive ? "active" : ""} ${isDone ? "done" : ""} ${isFailed ? "failed" : ""}`}
                  style={{ opacity: i > stageIdx && currentStage !== "done" ? 0.4 : 1 }}
                >
                  <div style={{ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: isDone ? "rgba(16,185,129,0.15)" : isActive ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.04)" }}>
                    {isDone ? <CheckCircle size={16} color="#10b981" /> : isActive ? <div className="spinner" style={{ width: 16, height: 16 }} /> : isFailed ? <XCircle size={16} color="#ef4444" /> : <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700 }}>{i + 1}</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 600, color: isDone ? "#10b981" : isActive ? "var(--accent)" : "var(--text-secondary)" }}>
                      {stage.label}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{stage.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {currentStage === "done" && (
            <div style={{ marginTop: 24, animation: "fadeUp 0.4s ease both" }}>
              <div style={{ padding: "20px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, marginBottom: 16, textAlign: "center" }}>
                <CheckCircle size={32} color="#10b981" style={{ margin: "0 auto 10px" }} />
                <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Processing complete!</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Your audio has been transcribed and indexed.</div>
              </div>
              <button className="btn-primary" onClick={() => router.push(`/transcript/${jobId}`)} style={{ width: "100%", padding: "14px", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                View Transcript & Chat <ArrowRight size={16} />
              </button>
            </div>
          )}

          {currentStage === "failed" && (
            <div style={{ marginTop: 24 }}>
              <div style={{ padding: "16px", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, marginBottom: 16 }}>
                <div style={{ fontWeight: 600, color: "#f87171", marginBottom: 4 }}>Processing failed</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{jobData?.error_message || "An unexpected error occurred."}</div>
              </div>
              <button className="btn-ghost" onClick={() => { setJobId(null); setFile(null); setCurrentStage("uploading"); }} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <RefreshCw size={14} /> Try again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
