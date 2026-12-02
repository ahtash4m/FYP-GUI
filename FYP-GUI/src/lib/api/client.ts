import { apiUrl } from "./config"

export class ApiError extends Error {
  status: number
  body?: unknown

  constructor(message: string, status: number, body?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.body = body
  }
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

/**
 * Helper to retrieve the JWT token and format the Authorization header.
 */
function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem("acne_jwt_token")
  if (token) {
    return { Authorization: `Bearer ${token}` }
  }
  return {}
}

function extractErrorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>
    if (typeof record.error === "string" && record.error.trim()) return record.error
    if (typeof record.msg === "string" && record.msg.trim()) return record.msg
  }
  return fallback
}

async function handleResponse<T>(res: Response, path: string, label: string): Promise<T> {
  const body = await parseJsonSafe(res)
  if (
    res.status === 401 &&
    !path.startsWith("/api/auth/login") &&
    !path.startsWith("/api/auth/register")
  ) {
    localStorage.removeItem("acne_jwt_token")
    localStorage.removeItem("acne_classification_auth_user_v1")
    window.dispatchEvent(new Event("cura:auth-expired"))
    throw new ApiError("Your session expired. Please sign in again.", 401, body)
  }
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(body, `${label} failed`), res.status, body)
  }
  return body as T
}

/**
 * Low-level JSON GET.
 */
export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: "GET",
    headers: { 
      Accept: "application/json",
      ...getAuthHeader()
    },
    credentials: "include",
  })
  return handleResponse<T>(res, path, `GET ${path}`)
}

export async function postJson<T>(path: string, data: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...getAuthHeader()
    },
    credentials: "include",
    body: JSON.stringify(data),
  })
  return handleResponse<T>(res, path, `POST ${path}`)
}

export async function patchJson<T>(path: string, data: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...getAuthHeader()
    },
    credentials: "include",
    body: JSON.stringify(data),
  })
  return handleResponse<T>(res, path, `PATCH ${path}`)
}

export async function deleteJson<T>(path: string): Promise<T | void> {
  const res = await fetch(apiUrl(path), {
    method: "DELETE",
    headers: { 
      Accept: "application/json",
      ...getAuthHeader()
    },
    credentials: "include",
  })
  return handleResponse<T | void>(res, path, `DELETE ${path}`)
}

/**
 * Multipart upload (e.g. scan image). Backend: POST /api/scans with file field "image".
 */
export async function postFormData<T>(path: string, form: FormData): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers: {
      ...getAuthHeader()
    },
    body: form,
    credentials: "include",
  })
  return handleResponse<T>(res, path, `POST ${path} (multipart)`)
}