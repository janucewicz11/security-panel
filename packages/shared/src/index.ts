export const TARGET_TITLE_MAX_LENGTH = 80;
export const TARGET_DESCRIPTION_MAX_LENGTH = 150;

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type ScanStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: string;
  database: 'up' | 'down';
}

export interface TargetDto {
  id: string;
  name: string;
  baseUrl: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTargetDto {
  baseUrl: string;
}

export interface UpdateTargetDto {
  name?: string;
  baseUrl?: string;
  notes?: string | null;
}

export interface ScanSummary {
  findingsCount: number;
  stub: boolean;
}

export interface ScanDto {
  id: string;
  targetId: string;
  status: ScanStatus;
  summary: ScanSummary | null;
  errorMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
}

export interface CreateScanDto {
  targetId: string;
}
