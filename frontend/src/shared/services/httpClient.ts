const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const targetUrl =
    API_BASE_URL && url.startsWith('/') ? `${API_BASE_URL}${url}` : url;

  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(targetUrl, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiClientError(
      0,
      'NETWORK_ERROR',
      'Koneksi jaringan terputus. Periksa internet Anda lalu coba lagi.'
    );
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const code = data?.error?.code || 'REQUEST_FAILED';
    const message = data?.error?.message || 'Permintaan gagal diproses.';
    throw new ApiClientError(res.status, code, message);
  }

  return data as T;
}
