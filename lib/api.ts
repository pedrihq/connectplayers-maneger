export type ApiResult<T = any> = {
  status: number;
  ok: boolean;
  data: T;
};

export async function apiRequest<T = any>(
  baseUrl: string,
  token: string | null,
  method: string,
  path: string,
  body?: unknown
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const cleanBase = baseUrl.replace(/\/$/, "");
  const res = await fetch(cleanBase + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let data: any = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // resposta não era JSON, mantém texto cru
  }

  return { status: res.status, ok: res.ok, data };
}
