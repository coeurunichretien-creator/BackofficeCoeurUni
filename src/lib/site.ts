import "server-only";
import { API } from "./server";

export type SiteData = {
  site: { heroTitle: string; heroText: string; contactEmail: string; instagram: string; facebook: string; tiktok: string; whatsapp: string };
  stores: { androidUrl: string; iosUrl: string; androidAvailable: boolean; iosAvailable: boolean };
  app: { supportEmail: string; cguUrl: string; privacyUrl: string };
  thought: { ref: string; verse: string; text: string } | null;
  events: { id: string; title: string; category: string; city: string; startsAt: string; imageUrl: string | null; online: boolean }[];
  members: number;
};
const FALLBACK: SiteData = {
  site: { heroTitle: "Deux cœurs, une même foi, un chemin vers le mariage.", heroText: "CoeurUni réunit des chrétiens qui cherchent une rencontre sérieuse, une communauté et de quoi nourrir leur foi chaque jour.", contactEmail: "contact@coeuruni.com", instagram: "", facebook: "", tiktok: "", whatsapp: "" },
  stores: { androidUrl: "", iosUrl: "", androidAvailable: false, iosAvailable: false },
  app: { supportEmail: "contact@coeuruni.com", cguUrl: "", privacyUrl: "" },
  thought: null, events: [], members: 0,
};
/** Contenu du site, géré depuis le back-office. Si l'API ne répond pas, le site reste en ligne avec ses textes d'origine. */
export async function siteData(): Promise<SiteData> {
  try {
    const r = await fetch(`${API}/v1/site`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return FALLBACK;
    return (await r.json()) as SiteData;
  } catch { return FALLBACK; }
}
/** N'accepte que des liens https saisis dans le back-office. */
export const safeUrl = (u: string) => (/^https:\/\/[^\s]+$/i.test(u) ? u : "");
