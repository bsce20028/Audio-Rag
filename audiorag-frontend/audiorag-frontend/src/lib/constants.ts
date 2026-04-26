export const SPEAKER_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  SPEAKER_00: { bg: "rgba(59,130,246,0.15)", text: "#60a5fa", border: "rgba(59,130,246,0.3)", dot: "#3b82f6" },
  SPEAKER_01: { bg: "rgba(16,185,129,0.15)", text: "#34d399", border: "rgba(16,185,129,0.3)", dot: "#10b981" },
  SPEAKER_02: { bg: "rgba(139,92,246,0.15)", text: "#a78bfa", border: "rgba(139,92,246,0.3)", dot: "#8b5cf6" },
  SPEAKER_03: { bg: "rgba(245,158,11,0.15)", text: "#fbbf24", border: "rgba(245,158,11,0.3)", dot: "#f59e0b" },
  UNKNOWN:    { bg: "rgba(100,116,139,0.15)", text: "#94a3b8", border: "rgba(100,116,139,0.3)", dot: "#64748b" },
};

export function getSpeakerColor(speaker: string) {
  return SPEAKER_COLORS[speaker] ?? SPEAKER_COLORS["UNKNOWN"];
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export const ACCEPTED_FORMATS = ["audio/mpeg", "audio/wav", "audio/mp4", "audio/x-m4a", "audio/webm", "audio/ogg"];
export const SUGGESTED_QUESTIONS = [
  "Summarize the key points of this conversation",
  "Who spoke the most and what did they discuss?",
  "What decisions or conclusions were made?",
  "What questions were asked during the conversation?",
];
