"use server";
import { postJson } from "@/lib/server";

export type WaitlistField = "firstName" | "email" | "whatsapp" | "confession" | "country";
export type WaitlistState =
  | { status: "idle" }
  | { status: "done"; firstName: string; email: string; mailed: boolean; already: boolean }
  | { status: "error"; errors: Partial<Record<WaitlistField | "form", string>> };

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);

/**
 * Inscription à la liste d'attente. Fonctionne aussi sans JavaScript : le formulaire s'envoie alors comme une page classique.
 * L'API refait toutes les vérifications ; on prévient seulement des oublis avant de l'appeler.
 */
export async function joinWaitlist(_prev: WaitlistState, fd: FormData): Promise<WaitlistState> {
  const body = {
    firstName: str(fd, "firstName", 40), lastName: str(fd, "lastName", 40), email: str(fd, "email", 120),
    confession: str(fd, "confession", 80), country: str(fd, "country", 80), church: str(fd, "church", 80),
    // Facultatif : même mise en forme que l'API (chiffres seuls, « + » devant l'indicatif, « 00 » devient « + »).
    whatsapp: str(fd, "whatsapp", 30).replace(/[\s.\-()/]/g, "").replace(/^00/, "+"),
    platform: ["android", "ios"].includes(String(fd.get("platform"))) ? String(fd.get("platform")) : "",
    captcha: str(fd, "captcha", 3000) || str(fd, "cf-turnstile-response", 3000) || undefined,
  };
  const errors: Partial<Record<WaitlistField, string>> = {};
  if (!body.firstName) errors.firstName = "Indiquez votre prénom.";
  if (!/^\S+@\S+\.\S+$/.test(body.email)) errors.email = "Écrivez une adresse e-mail complète, par exemple prenom@exemple.com.";
  if (body.whatsapp && !/^\+?\d{8,15}$/.test(body.whatsapp)) errors.whatsapp = "Écrivez un numéro WhatsApp valide, avec l'indicatif du pays, par exemple +221 77 123 45 67.";
  if (!body.confession) errors.confession = "Choisissez votre confession.";
  if (!body.country) errors.country = "Choisissez votre pays.";
  if (Object.keys(errors).length) return { status: "error", errors };
  try {
    const r = await postJson("/v1/site/waitlist", body);
    const data = (await r.json().catch(() => null)) as { mailed?: boolean; already?: boolean; message?: string; code?: string } | null;
    // Numéro déjà inscrit : l'erreur s'affiche sous le champ concerné.
    if (r.status === 409 && data?.code === "telephone_deja_inscrit") return { status: "error", errors: { whatsapp: data.message ?? "Ce numéro WhatsApp est déjà inscrit sur la liste d'attente." } };
    if (!r.ok) return { status: "error", errors: { form: data?.message ?? "L'inscription n'a pas abouti. Réessayez dans un instant." } };
    return { status: "done", firstName: body.firstName, email: body.email, mailed: !!data?.mailed, already: !!data?.already };
  } catch {
    return { status: "error", errors: { form: "Le service est momentanément indisponible. Réessayez dans un instant." } };
  }
}
