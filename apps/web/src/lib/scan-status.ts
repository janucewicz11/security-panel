import type { ScanDto, ScanStatus } from '@security-check/shared';

export function scanStatusLabel(status: ScanStatus): string {
  switch (status) {
    case 'queued':
      return 'Czeka';
    case 'running':
      return 'Trwa';
    case 'completed':
      return 'Skończony';
    case 'failed':
      return 'Nieudany';
  }
}

export function isScanActive(status: ScanStatus): boolean {
  return status === 'queued' || status === 'running';
}

export function latestScan(scans: ScanDto[] | undefined): ScanDto | null {
  return scans?.[0] ?? null;
}
