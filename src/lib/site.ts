import "server-only";
import { API } from "./server";
import { LANDING, LEGAL } from "./site-content";

export type Landing = typeof LANDING;
export type LegalPage = { title: string; updated: string; text: string };
export type SiteData = {
  landing: Landing;
  premiumPerks: Record<"discovery" | "seeLikes" | "unlimitedLikes" | "advancedFilters" | "longerVoice" | "morePrayers", boolean>;
  site: { heroTitle: string; heroText: string; contactEmail: string; instagram: string; facebook: string; tiktok: string; whatsapp: string };
  stores: { androidUrl: string; iosUrl: string; androidAvailable: boolean; iosAvailable: boolean };
  app: { supportEmail: string; cguUrl: string; privacyUrl: string };
  /** Choix du formulaire « Me prévenir », tirés des listes des réglages. */
  waitlist: { confessions: string[]; countries: string[] };
  thought: { ref: string; verse: string; text: string } | null;
  events: { id: string; title: string; category: string; city: string; startsAt: string; imageUrl: string | null; online: boolean }[];
  members: number;
};
const FALLBACK: SiteData = {
  landing: LANDING,
  premiumPerks: { discovery: true, seeLikes: true, unlimitedLikes: true, advancedFilters: true, longerVoice: true, morePrayers: true },
  site: { heroTitle: "Se rencontrer, prier, grandir, ensemble dans la foi.", heroText: "Une communauté chrétienne pour se faire des amis, prier les uns pour les autres, grandir dans la foi et servir ensemble. Et pour ceux qui le souhaitent, rencontrer l'âme sœur.", contactEmail: "contact@coeur-uni.com", instagram: "", facebook: "", tiktok: "", whatsapp: "" },
  stores: { androidUrl: "", iosUrl: "", androidAvailable: false, iosAvailable: false },
  app: { supportEmail: "contact@coeur-uni.com", cguUrl: "", privacyUrl: "" },
  waitlist: {
    confessions: ["Catholique", "Évangélique", "Protestante", "Pentecôtiste", "Orthodoxe", "Adventiste", "Autre confession chrétienne"],
    countries: ["Sénégal", "Côte d'Ivoire", "Cameroun", "Bénin", "Togo", "RD Congo", "Congo", "Gabon", "Burkina Faso", "Mali", "Guinée", "France", "Belgique", "Canada", "États-Unis", "Autre pays"],
  },
  thought: null, events: [], members: 0,
};
/** Contenu du site, géré depuis le back-office. Si l'API ne répond pas, le site reste en ligne avec ses textes d'origine. */
export async function siteData(): Promise<SiteData> {
  try {
    const r = await fetch(`${API}/v1/site`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return FALLBACK;
    const d = (await r.json()) as Partial<SiteData>;
    return { ...FALLBACK, ...d, landing: d.landing ?? FALLBACK.landing, premiumPerks: d.premiumPerks ?? FALLBACK.premiumPerks, waitlist: d.waitlist?.confessions?.length && d.waitlist.countries?.length ? d.waitlist : FALLBACK.waitlist };
  } catch { return FALLBACK; }
}
/** N'accepte que des liens https saisis dans le back-office. */
export const safeUrl = (u: string) => (/^https:\/\/[^\s]+$/i.test(u) ? u : "");

/** Textes des pages légales, gérés depuis le back-office. */
export async function legalData(): Promise<{ legal: Record<keyof typeof LEGAL, LegalPage>; contactEmail: string }> {
  const fallback = { legal: LEGAL, contactEmail: FALLBACK.site.contactEmail };
  try {
    const r = await fetch(`${API}/v1/site/legal`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return fallback;
    const d = (await r.json()) as Partial<typeof fallback>;
    return { legal: { ...LEGAL, ...d.legal }, contactEmail: d.contactEmail || fallback.contactEmail };
  } catch { return fallback; }
}
/** Image choisie dans le back-office : un fichier du site (/img/…) ou une adresse https. Sinon, l'image d'origine. */
export const safeImage = (src: string | undefined, fallback: string) => (src && (/^\/img\/[\w./-]+$/.test(src) || /^https:\/\/[^\s]+$/i.test(src)) ? src : fallback);
