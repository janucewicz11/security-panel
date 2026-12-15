export interface ScanRequest {
  targetUrl: string;
  detectors?: string[];
}

export interface ScanResultSummary {
  targetUrl: string;
  findingsCount: number;
  status: 'completed' | 'failed';
}

/** Placeholder — real scanner engine lands in later steps. */
export function createScannerEngine() {
  return {
    async run(request: ScanRequest): Promise<ScanResultSummary> {
      return {
        targetUrl: request.targetUrl,
        findingsCount: 0,
        status: 'completed',
      };
    },
  };
}
