export interface User {
  id: string;
  name: string;
  email: string;
}

export interface DocumentSummary {
  id: string;
  fileName: string;
  fileType: string;
  summary: string;
  keyPoints: string[];
  createdAt: number;
}

export interface AnalysisRequest {
  base64: string;
  mimeType: string;
  fileName: string;
  customPrompt?: string;
}

export enum AppState {
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
}