export interface ParsedTargetUrl {
  baseUrl: string;
  hostname: string;
}

export function parseTargetUrl(raw: string): ParsedTargetUrl {
  const trimmed = raw.trim();
  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Adres musi być poprawnym URL-em http albo https');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Adres musi zaczynać się od http:// albo https://');
  }

  if (!parsed.hostname) {
    throw new Error('Adres musi zawierać nazwę hosta');
  }

  parsed.hash = '';
  const baseUrl = parsed.toString().replace(/\/$/, '') || parsed.origin;

  return {
    baseUrl,
    hostname: parsed.hostname,
  };
}
