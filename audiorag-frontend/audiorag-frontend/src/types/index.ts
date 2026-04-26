export interface UploadResponse {
  job_id: string;
  status: string;
  message: string;
}

export interface JobStatus {
  job_id: string;
  status: "PENDING" | "PROCESSING" | "DONE" | "FAILED";
  original_filename?: string;
  created_at?: string;
  completed_at?: string;
  error_message?: string;
}

export interface TranscriptSegment {
  speaker: string;
  text: string;
  start: number;
  end: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface HistoryItem {
  job_id: string;
  filename: string;
  uploaded_at: string;
  status: string;
}

export type PipelineStage =
  | "uploading"
  | "transcribing"
  | "segmenting"
  | "embedding"
  | "done"
  | "failed";
