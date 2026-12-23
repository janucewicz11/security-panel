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
