export type Line = { day?: string; ref: string; verse: string; text: string; author?: string; line: number; error?: string };

/** Découpe un texte tabulé ou CSV en cellules, guillemets compris. */
function cells(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cur = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else quoted = false; } else cur += c; }
    else if (c === '"' && cur.trim() === "") quoted = true;
    else if (c === sep) { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  row.push(cur); rows.push(row);
  return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
}

const toDay = (s: string): string | null => {
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
};
const realDay = (d: string) => { const x = new Date(`${d}T00:00:00Z`); return !Number.isNaN(x.getTime()) && x.toISOString().slice(0, 10) === d; };

/**
 * Lit des pensées collées depuis un tableur ou un fichier.
 * Colonnes : [date], référence, verset, méditation, [auteur]. Séparateur : tabulation, « | », point-virgule ou virgule.
 */
export function parseThoughts(input: string): { lines: Line[]; dated: number; separator: string } {
  const text = input.replace(/^﻿/, "");
  const first = text.split("\n").slice(0, 5).join("\n");
  const sep = first.includes("\t") ? "\t" : first.includes("|") ? "|" : first.split(";").length >= first.split(",").length ? ";" : ",";
  let rows = cells(text, sep);
  if (rows[0] && /r[ée]f[ée]rence|verset/i.test(rows[0].join(" ")) && !toDay(rows[0][0])) rows = rows.slice(1).map((r) => r);
  const header = rows.length !== cells(text, sep).length ? 1 : 0;
  let dated = 0;
  const lines = rows.map((r, i) => {
    const day = toDay(r[0] ?? "");
    const c = day ? r.slice(1) : r;
    const l: Line = { day: day ?? undefined, ref: c[0] ?? "", verse: c[1] ?? "", text: c[2] ?? "", author: c[3] || undefined, line: i + 1 + header };
    if (day) dated++;
    if (day && !realDay(day)) l.error = `La date ${r[0]} n'existe pas`;
    else if (c.length < 3) l.error = "Il manque une colonne : référence, verset et méditation sont attendus";
    else if (l.ref.length < 2 || l.ref.length > 80) l.error = "Référence absente ou trop longue (80 caractères au plus)";
    else if (l.verse.length < 5 || l.verse.length > 600) l.error = "Verset absent ou trop long (600 caractères au plus)";
    else if (l.text.length < 5 || l.text.length > 1200) l.error = "Méditation absente ou trop longue (1 200 caractères au plus)";
    else if ((l.author?.length ?? 0) > 80) l.error = "Auteur trop long (80 caractères au plus)";
    return l;
  });
  return { lines, dated, separator: sep === "\t" ? "tabulation" : sep };
}

export const TEMPLATE = `date;référence;verset;méditation;auteur
2027-01-01;Psaume 23, 1;L'Éternel est mon berger : je ne manquerai de rien.;Commencer l'année en se rappelant qui conduit le troupeau.;Méditation du jour
2027-01-02;Jean 15, 12;Aimez-vous les uns les autres, comme je vous ai aimés.;Aimer n'est pas d'abord ressentir, c'est choisir.;
;Proverbes 3, 5;Confie-toi en l'Éternel de tout ton cœur.;Une ligne sans date se pose à la suite, sur le premier jour libre.;
`;
