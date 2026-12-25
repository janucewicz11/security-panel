import type {
  CreateTargetDto,
  ScanDto,
  TargetDto,
  UpdateTargetDto,
} from '@security-check/shared';

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) {
      return body.message[0] ?? `HTTP ${response.status}`;
    }
    if (body.message) {
      return body.message;
    }
  } catch {
    // ignore non-JSON errors
  }

  return `HTTP ${response.status}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function listTargets() {
  return request<TargetDto[]>('/targets');
}

export function getTarget(id: string) {
  return request<TargetDto>(`/targets/${id}`);
}

export function createTarget(input: CreateTargetDto) {
  return request<TargetDto>('/targets', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTarget(id: string, input: UpdateTargetDto) {
  return request<TargetDto>(`/targets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteTarget(id: string) {
  return request<void>(`/targets/${id}`, { method: 'DELETE' });
}

export function createScan(targetId: string) {
  return request<ScanDto>('/scans', {
    method: 'POST',
    body: JSON.stringify({ targetId }),
  });
}

export function getScan(id: string) {
  return request<ScanDto>(`/scans/${id}`);
}

export function listTargetScans(targetId: string) {
  return request<ScanDto[]>(`/targets/${targetId}/scans`);
}
