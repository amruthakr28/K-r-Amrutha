export type Theme = "forest-deep" | "research-light";

export interface DocumentItem {
  id: string;
  name: string;
  category: string;
  pages: number;
  content: string;
  chunksCount: number;
  uploadedAt: string;
  type: string; // 'pdf' | 'doc' | 'ppt' | 'notes' | 'file' | 'image'
  fileSize?: string;
}

export interface ActivityLog {
  id: string;
  type: "search" | "upload" | "delete" | "update" | "workflow_run" | "guardrail_violation";
  message: string;
  timestamp: string;
}

export interface TokenRecord {
  timestamp: string;
  tokens: number;
  cost: number;
}

export interface Stats {
  totalDocuments: number;
  totalPages: number;
  totalChunks: number;
  totalTokens: number;
  averageLatency: number;
  savedDocumentsCount: number;
  recentHistory: ActivityLog[];
  tokenHistory: TokenRecord[];
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: "on_upload" | "manual";
  actions: string[];
}

export interface ChunkMatch {
  docName: string;
  text: string;
  score: number;
  pagesRef: string;
  isIrrelevant: boolean;
  rejectionReason?: string;
}

export interface QueryResponse {
  success: boolean;
  answer: string;
  reasoning: string;
  chunksUsed: ChunkMatch[];
  irrelevantChunks?: ChunkMatch[];
  guardrails: {
    inputPassed: boolean;
    outputPassed: boolean;
    details: {
      inputMessage: string;
      outputMessage: string;
    };
  };
  tokensUsed: {
    prompt: number;
    response: number;
    total: number;
  };
  latency: number;
}
