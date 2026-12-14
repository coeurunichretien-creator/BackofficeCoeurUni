export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const num = (n: number) => n.toLocaleString("fr-FR").replace(/[  ]/g, " ");
export const fcfa = (n: number) => `${num(n)} FCFA`;
const d = (v: string | Date) => (typeof v === "string" ? new Date(v) : v);
export const day = (v: string | Date | null | undefined) => (v ? d(v).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const dayLong = (v: string | Date) => d(v).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const dateTime = (v: string | Date | null | undefined) => (v ? d(v).toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
export function ago(v: string | Date | null | undefined) {
  if (!v) return "jamais";
  const s = (Date.now() - d(v).getTime()) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `il y a ${Math.floor(s / 86400)} j`;
  return day(v);
}
export const pct = (n: number) => `${(n * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
export const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n > 1 ? many : one}`;
/** Date locale au format AAAA-MM-JJ, pour les champs de date. */
export const isoDay = (v: Date = new Date()) => `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(v.getDate()).padStart(2, "0")}`;
export const toLocalInput = (v: string | Date) => { const x = d(v); return `${isoDay(x)}T${String(x.getHours()).padStart(2, "0")}:${String(x.getMinutes()).padStart(2, "0")}`; };
