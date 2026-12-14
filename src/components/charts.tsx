"use client";
import { useMemo, useRef, useState } from "react";
import { num } from "@/lib/format";

type Point = { day: string; value: number };
const label = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const niceMax = (v: number) => { if (v <= 4) return 4; const p = 10 ** Math.floor(Math.log10(v)); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };

/** Série dans le temps : courbe (`line`) ou barres (`bar`). Une seule teinte, grille discrète, valeur au survol ou au clavier. */
export function TimeChart({ data, kind, unit, height = 220, title }: { data: Point[]; kind: "line" | "bar"; unit: (n: number) => string; height?: number; title: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const W = 720, H = height, L = 44, R = 12, T = 12, B = 26;
  const max = useMemo(() => niceMax(Math.max(1, ...data.map((d) => d.value))), [data]);
  const n = data.length;
  const x = (i: number) => (kind === "bar" ? L + ((i + 0.5) * (W - L - R)) / n : L + (i * (W - L - R)) / Math.max(1, n - 1));
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const ticks = [0, max / 2, max];
  const every = Math.max(1, Math.ceil(n / 6));
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join("");
  const bw = Math.max(2, Math.min(22, ((W - L - R) / n) * 0.68));
  const move = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    const i = kind === "bar" ? Math.floor(((px - L) / (W - L - R)) * n) : Math.round(((px - L) / (W - L - R)) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };
  const short = (v: number) => (v >= 1e6 ? `${(v / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M` : v >= 1e4 ? `${Math.round(v / 1e3)} k` : num(v));
  const h = hover !== null ? data[hover] : null;

  return (
    <div ref={box} className="relative" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`${title}. Total sur la période : ${unit(data.reduce((s, d) => s + d.value, 0))}.`} tabIndex={0}
        onMouseMove={(e) => move(e.clientX)} onTouchStart={(e) => move(e.touches[0].clientX)} onTouchMove={(e) => move(e.touches[0].clientX)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") setHover((v) => Math.min(n - 1, (v ?? -1) + 1)); if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? n) - 1)); if (e.key === "Escape") setHover(null); }} onBlur={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#ece7f3" strokeWidth="1" />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11.5" fill="#9a93aa" className="tnum">{short(t)}</text>
          </g>
        ))}
        {data.map((d, i) => (i % every === 0 || i === n - 1) && (i === n - 1 || n - 1 - i >= every * 0.6) ? <text key={d.day} x={x(i)} y={H - 7} textAnchor={i === n - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize="11.5" fill="#9a93aa">{label(d.day)}</text> : null)}
        {kind === "line" ? (
          <>
            <path d={`${path}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill="#8055c7" opacity="0.1" />
            <path d={path} fill="none" stroke="#6a40b0" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {h && <><line x1={x(hover!)} x2={x(hover!)} y1={T} y2={y(0)} stroke="#c3aae9" strokeWidth="1" /><circle cx={x(hover!)} cy={y(h.value)} r="4.5" fill="#6a40b0" stroke="#fff" strokeWidth="2" /></>}
          </>
        ) : (
          data.map((d, i) => {
            const top = y(d.value), hgt = y(0) - top, r = Math.min(4, bw / 2, hgt);
            return d.value > 0 ? <path key={d.day} d={`M${x(i) - bw / 2},${y(0)}V${top + r}q0,-${r} ${r},-${r}h${bw - 2 * r}q${r},0 ${r},${r}V${y(0)}Z`} fill={hover === i ? "#54318f" : "#8055c7"} /> : null;
          })
        )}
      </svg>
      {h && (
        <div className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-lg bg-brand-900 px-2.5 py-1.5 text-center text-white shadow-pop" style={{ left: `${Math.min(88, Math.max(12, (x(hover!) / W) * 100))}%` }}>
          <div className="tnum text-[13.5px] font-semibold">{unit(h.value)}</div>
          <div className="text-[11.5px] text-[#cdbfe8]">{label(h.day)}</div>
        </div>
      )}
    </div>
  );
}

/** Classement : une barre par ligne, valeur écrite au bout. */
export function Bars({ rows, unit }: { rows: { label: string; value: number; note?: string }[]; unit: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13.5px]"><span className="truncate font-medium text-ink">{r.label}</span><span className="tnum shrink-0 text-muted">{unit(r.value)}{r.note ? ` · ${r.note}` : ""}</span></div>
          <div className="h-2 rounded-full bg-[#efeaf6]"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${Math.max(r.value ? 2 : 0, (r.value / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
