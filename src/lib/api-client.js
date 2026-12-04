"use client";

import { getCurrentUser } from "@/lib/store";

/**
 * Resolves the Express backend base URL for browser/client mutations.
 */
export function getPublicExpressBaseUrl() {
  const configured = (
    process.env.NEXT_PUBLIC_SERVER_API || "http://localhost:8000"
  )
    .trim()
    .replace(/\/+$/, "");
  return configured;
}

/**
 * Builds full Express API URL from a relative path (e.g. "/api/users/users").
 */
export function buildApiUrl(path) {
  if (!path) return getPublicExpressBaseUrl();
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getPublicExpressBaseUrl()}${normalized}`;
}

/**
 * Builds authenticated headers for client -> Express requests using the active session user.
 */
export function buildClientAuthHeaders(extraHeaders = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };

  try {
    const user = getCurrentUser();
    if (user) {
      const uid = user.id || user._id || "";
      if (uid) headers["x-user-id"] = String(uid);
      if (user.role) headers["x-user-role"] = String(user.role).toLowerCase().trim();
      if (user.email) headers["x-user-email"] = String(user.email).toLowerCase().trim();
      if (user.name) headers["x-user-name"] = encodeURIComponent(String(user.name));
    }
  } catch {
    // Ignore storage read errors
  }

  return headers;
}

/**
 * Unified client fetch wrapper targeting the Express.js backend API.
 * Automatically attaches auth headers and parses JSON safely.
 */
export async function apiFetch(path, options = {}) {
  const url = buildApiUrl(path);
  const {
    auth = true,
    headers: customHeaders = {},
    body,
    ...restOptions
  } = options;

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const baseHeaders = auth
    ? buildClientAuthHeaders(customHeaders)
    : { "Content-Type": "application/json", ...customHeaders };

  if (isFormData) {
    delete baseHeaders["Content-Type"];
  }

  const finalBody =
    body !== undefined && body !== null && !isFormData && typeof body !== "string"
      ? JSON.stringify(body)
      : body;

  try {
    const res = await fetch(url, {
      ...restOptions,
      headers: baseHeaders,
      body: finalBody,
    });

    const data = await res.json().catch(() => null);
    return {
      ok: res.ok,
      status: res.status,
      data,
      error: res.ok ? null : data?.message || `HTTP ${res.status}`,
    };
  } catch (err) {
    console.error(`[apiFetch] Failed ${url}:`, err?.message || err);
    return {
      ok: false,
      status: 503,
      data: null,
      error: "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।",
    };
  }
}

export const apiGet = (path, opts = {}) => apiFetch(path, { ...opts, method: "GET" });
export const apiPost = (path, body, opts = {}) =>
  apiFetch(path, { ...opts, method: "POST", body });
export const apiPut = (path, body, opts = {}) =>
  apiFetch(path, { ...opts, method: "PUT", body });
export const apiPatch = (path, body, opts = {}) =>
  apiFetch(path, { ...opts, method: "PATCH", body });
export const apiDelete = (path, opts = {}) => apiFetch(path, { ...opts, method: "DELETE" });
