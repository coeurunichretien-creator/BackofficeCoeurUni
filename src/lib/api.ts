"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string>) { super(message); }
}

/** Appel au back-office. Renvoie les données, ou lève une erreur dont le message est déjà lisible par un humain. */
export async function api<T = any>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown, base = "/api/bo"): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, { method, headers: { "x-cu": "1", ...(body !== undefined && !isForm ? { "content-type": "application/json" } : {}) }, body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "hors_ligne", "Connexion impossible. Vérifiez votre réseau puis réessayez.");
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && base === "/api/bo") {
    window.location.href = `/admin/connexion?retour=${encodeURIComponent(window.location.pathname)}`;
    throw new ApiError(401, "session_expiree", "Votre session a expiré.");
  }
  if (!res.ok) {
    const first = data?.fields ? Object.entries(data.fields as Record<string, string>)[0] : null;
    throw new ApiError(res.status, data?.code ?? "erreur", first ? `${data.message} (${first[0]} : ${first[1]})` : data?.message ?? "Une erreur est survenue.", data?.fields);
  }
  return data as T;
}
export const session = <T = any>(action: string, body?: unknown) => api<T>("POST", `/${action}`, body ?? {}, "/api/session");

export const qs = (o: Record<string, string | number | boolean | undefined | null>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== "" && v !== false) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

/** Charge des données et les garde à jour : `reload()` après une action, l'ancienne liste reste affichée pendant le rechargement. */
export function useApi<T = any>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: !!path });
  const seq = useRef(0);
  const load = useCallback(async () => {
    if (!path) return;
    const n = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api<T>("GET", path);
      if (n === seq.current) setState({ data, error: null, loading: false });
    } catch (e) {
      if (n === seq.current) setState((s) => ({ ...s, error: (e as Error).message, loading: false }));
    }
  }, [path]);
  useEffect(() => { void load(); }, [load]);
  return { ...state, reload: load };
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  return (await api<{ url: string }>("POST", "/uploads", form)).url;
}
