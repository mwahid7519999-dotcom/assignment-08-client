const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/** JSON 안전하게 파싱 — HTML/empty response-এ crash করে না */
async function safeJson(res: Response): Promise<any | null> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** JWT 캐시 삭제 */
function clearToken(email: string) {
  localStorage.removeItem(`booknook_jwt_${email}`);
}

/** JWT 가져오기 — 캐시가 있으면 쓰고, 없으면 /jwt에서 발급 */
export async function getJwtToken(email: string, forceRefresh = false): Promise<string> {
  if (!forceRefresh) {
    const cached = localStorage.getItem(`booknook_jwt_${email}`);
    if (cached) return cached;
  }

  const res = await fetch(`${API_URL}/jwt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await safeJson(res);
  if (!res.ok || !data?.token) {
    throw new Error(data?.message || `JWT 발급 실패 (${res.status})`);
  }

  localStorage.setItem(`booknook_jwt_${email}`, data.token);
  return data.token;
}

/** headers를 Headers object로 통일 */
function mergeHeaders(options: RequestInit, token: string): Headers {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  // body가 있고 FormData가 아닐 때만 JSON Content-Type 설정
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

export async function fetchWithAuth(
  endpoint: string,
  email: string,
  options: RequestInit = {}
) {
  // 1차 시도
  let token = await getJwtToken(email);
  let res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: mergeHeaders(options, token),
  });

  // 401이면 캐시된 token이 만료된 것 → 새로 발급받아 1회 재시도
  if (res.status === 401) {
    clearToken(email);
    token = await getJwtToken(email, true);
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: mergeHeaders(options, token),
    });
  }

  const data = await safeJson(res);
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }
  return data;
}