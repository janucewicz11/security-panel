export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type ScanStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: string;
  database: 'up' | 'down';
}
