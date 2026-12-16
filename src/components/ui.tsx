"use client";
import { CaretLeft, CaretRight, CircleNotch, MagnifyingGlass, UploadSimple, WarningCircle, X } from "@phosphor-icons/react";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { uploadImage } from "@/lib/api";
import { cx, num } from "@/lib/format";

// ───────────── Marque ─────────────
/** Emblème seul : disque violet ("brand") ou cœur et croix en blanc pour un fond coloré ("white"). */
export function Mark({ size = 22, tone = "brand" }: { size?: number; tone?: "brand" | "white" }) {
  return <img src={tone === "white" ? "/brand/glyph-white.webp" : "/brand/mark.webp"} alt="" width={size} height={size} className="shrink-0" />;
}
/**
 * Logo complet. `tone` décrit le fond : "light" pour un fond clair (« Cœur » en encre),
 * "dark" pour un fond sombre (« Cœur » en blanc). `size` garde l'échelle de l'ancien mot-symbole.
 */
export const Wordmark = ({ className, size = 20, tone = "light" }: { className?: string; size?: number; tone?: "light" | "dark" }) => {
  const h = Math.round(size * 1.7);
  return <img src={`/brand/logo-${tone}.webp`} alt="CoeurUni" height={h} width={Math.round(h * 4.5)} className={cx("block w-auto shrink-0", className)} style={{ height: h }} />;
};

// ───────────── Boutons ─────────────
type Variant = "primary" | "secondary" | "ghost" | "danger" | "dangerSoft";
const VARIANT: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300",
  secondary: "bg-white text-ink border border-line hover:border-brand-300 hover:bg-brand-50 disabled:text-faint",
  ghost: "text-brand-700 hover:bg-brand-50 disabled:text-faint",
  danger: "bg-danger text-white hover:brightness-95 disabled:opacity-50",
  dangerSoft: "text-danger hover:bg-danger-50 disabled:opacity-50",
};
export function Button({ variant = "primary", size = "md", loading, icon, children, className, ...p }: ComponentProps<"button"> & { variant?: Variant; size?: "sm" | "md"; loading?: boolean; icon?: ReactNode }) {
  return (
    <button type="button" {...p} disabled={p.disabled || loading} className={cx("inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors disabled:cursor-not-allowed", size === "sm" ? "h-8 px-3 text-[13.5px]" : "h-10 px-4 text-[14.5px]", VARIANT[variant], className)}>
      {loading ? <CircleNotch size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}
export const IconButton = ({ label, children, className, ...p }: ComponentProps<"button"> & { label: string }) => (
  <button type="button" aria-label={label} title={label} {...p} className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-muted transition-colors hover:bg-brand-50 hover:text-brand-700 disabled:opacity-40", className)}>{children}</button>
);

// ───────────── Champs ─────────────
const CONTROL = "rounded-[10px] border border-line bg-white px-3 text-[14.5px] text-ink placeholder:text-faint transition-colors hover:border-brand-300 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-100 disabled:bg-mist disabled:text-muted";
/** Pleine largeur par défaut ; une largeur passée en classe la remplace. */
const wide = (c?: string) => (c && /(^|\s)w-/.test(c) ? "" : "w-full");
export const Input = ({ className, ...p }: ComponentProps<"input">) => <input {...p} className={cx(CONTROL, wide(className), "h-10", className)} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea {...p} className={cx(CONTROL, "w-full min-h-24 py-2.5 leading-relaxed", className)} />;
export const Select = ({ className, children, ...p }: ComponentProps<"select">) => (
  <select {...p} className={cx(CONTROL, wide(className), "h-10 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 256 256%22><path fill=%22%236a627c%22 d=%22M213.66 101.66l-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z%22/></svg>')] bg-[right_12px_center] bg-no-repeat pr-9", className)}>{children}</select>
);
export function Field({ label, hint, error, children, className }: { label: string; hint?: ReactNode; error?: string | null; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-[13.5px] font-semibold text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-danger"><WarningCircle size={15} weight="fill" />{error}</span> : hint ? <span className="mt-1.5 block text-[13px] leading-snug text-muted">{hint}</span> : null}
    </label>
  );
}
export function Switch({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={cx("flex items-start justify-between gap-4 py-1", disabled && "opacity-60")}>
      <span>
        <span className="block text-[14.5px] font-medium text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className={cx("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-brand-600" : "bg-[#cfc8dc]")}>
        <span className={cx("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform", checked && "translate-x-5")} />
      </button>
    </label>
  );
}
export function Search({ value, onChange, placeholder = "Rechercher" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [local, setLocal] = useState(value);
  const cb = useRef(onChange); cb.current = onChange;
  useEffect(() => { const t = setTimeout(() => local !== value && cb.current(local), 300); return () => clearTimeout(t); }, [local, value]);
  useEffect(() => setLocal(value), [value]);
  return (
    <div className="relative w-full max-w-xs">
      <MagnifyingGlass size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
      <Input type="search" value={local} onChange={(e) => setLocal(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="pl-9" />
    </div>
  );
}
/** Choix exclusif court, affiché en onglets. */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[]; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="scroll-thin inline-flex max-w-full gap-1 overflow-x-auto rounded-[12px] bg-[#ece7f4] p-1">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} onClick={() => onChange(o.value)} className={cx("flex h-8 shrink-0 items-center gap-1.5 rounded-[9px] px-3 text-[13.5px] font-semibold whitespace-nowrap transition-colors", o.value === value ? "bg-white text-brand-800 shadow-[0_1px_2px_rgb(40_23_70/0.12)]" : "text-muted hover:text-ink")}>
          {o.label}
          {o.count !== undefined && o.count > 0 && <span className={cx("tnum rounded-full px-1.5 text-[12px]", o.value === value ? "bg-brand-100 text-brand-700" : "bg-white/70")}>{num(o.count)}</span>}
        </button>
      ))}
    </div>
  );
}

// ───────────── Affichage ─────────────
type Tone = "neutral" | "brand" | "ok" | "warn" | "danger" | "gold";
const TONE: Record<Tone, string> = { neutral: "bg-[#eeeaf4] text-[#514a63]", brand: "bg-brand-100 text-brand-700", ok: "bg-ok-50 text-ok", warn: "bg-warn-50 text-warn", danger: "bg-danger-50 text-danger", gold: "bg-gold-50 text-gold-700 ring-1 ring-inset ring-gold-100" };
export const Badge = ({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) => <span className={cx("inline-flex h-[22px] items-center gap-1 rounded-full px-2 text-[12.5px] font-semibold whitespace-nowrap", TONE[tone], className)}>{children}</span>;
export const Panel = ({ children, className, ...p }: ComponentProps<"section">) => <section {...p} className={cx("rounded-2xl border border-line bg-white", className)}>{children}</section>;
export function PanelHead({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div><h2 className="font-display text-[17px] font-semibold text-ink">{title}</h2>{description && <p className="mt-0.5 max-w-[68ch] text-[13.5px] text-muted">{description}</p>}</div>
      {action}
    </div>
  );
}
export function PageHeader({ title, description, children }: { title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-[27px] leading-tight font-semibold tracking-[-0.01em] text-ink">{title}</h1>
        {description && <p className="mt-1 max-w-[72ch] text-[14.5px] text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
export function Avatar({ name, url, size = 36 }: { name: string; url?: string | null; size?: number }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return url ? <img src={url} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-full bg-brand-100 object-cover" style={{ width: size, height: size }} /> : <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-brand-100 font-semibold text-brand-700" style={{ width: size, height: size, fontSize: size * 0.38 }}>{initials || "?"}</span>;
}
export function Empty({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {icon && <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-600">{icon}</div>}
      <p className="font-display text-[17px] font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-[46ch] text-[14px] text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export const ErrorNote = ({ message, retry }: { message: string; retry?: () => void }) => (
  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/25 bg-danger-50 px-4 py-3 text-[14px] text-danger">
    <span className="flex items-center gap-2"><WarningCircle size={18} weight="fill" />{message}</span>
    {retry && <Button size="sm" variant="secondary" onClick={retry}>Réessayer</Button>}
  </div>
);
export const Rows = ({ n = 6 }: { n?: number }) => <div className="space-y-3 p-5" aria-busy="true" aria-label="Chargement">{Array.from({ length: n }, (_, i) => <div key={i} className="skeleton h-9" style={{ opacity: 1 - i * 0.12 }} />)}</div>;

// ───────────── Tableau ─────────────
export type Col<T> = { head: string; cell: (row: T) => ReactNode; className?: string; align?: "right" };
export function Table<T extends { id: string }>({ cols, rows, onRow, loading, error, retry, empty }: { cols: Col<T>[]; rows: T[] | undefined; onRow?: (row: T) => void; loading?: boolean; error?: string | null; retry?: () => void; empty: ReactNode }) {
  if (error) return <div className="p-4"><ErrorNote message={error} retry={retry} /></div>;
  if (!rows) return <Rows />;
  if (!rows.length) return <>{empty}</>;
  return (
    <div className={cx("scroll-thin overflow-x-auto transition-opacity", loading && "opacity-60")}>
      <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-line">{cols.map((c) => <th key={c.head} scope="col" className={cx("h-10 px-4 text-[12.5px] font-semibold whitespace-nowrap text-muted first:pl-5 last:pr-5", c.align === "right" && "text-right", c.className)}>{c.head}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} tabIndex={onRow ? 0 : undefined} onClick={onRow ? () => onRow(r) : undefined} onKeyDown={onRow ? (e) => { if (e.key === "Enter") onRow(r); } : undefined} className={cx("border-b border-line/70 last:border-0", onRow && "cursor-pointer transition-colors hover:bg-brand-50/60 focus-visible:bg-brand-50")}>
              {cols.map((c) => <td key={c.head} className={cx("px-4 py-2.5 align-middle first:pl-5 last:pr-5", c.align === "right" && "tnum text-right", c.className)}>{c.cell(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Pager({ page, size, total, onPage }: { page: number; size: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (total <= size) return total ? <p className="border-t border-line px-5 py-3 text-[13px] text-muted">{num(total)} résultat{total > 1 ? "s" : ""}</p> : null;
  return (
    <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-[13px] text-muted">
      <span className="tnum">{num((page - 1) * size + 1)} à {num(Math.min(total, page * size))} sur {num(total)}</span>
      <span className="flex items-center gap-1">
        <IconButton label="Page précédente" disabled={page <= 1} onClick={() => onPage(page - 1)}><CaretLeft size={16} /></IconButton>
        <span className="tnum px-1">Page {page} sur {pages}</span>
        <IconButton label="Page suivante" disabled={page >= pages} onClick={() => onPage(page + 1)}><CaretRight size={16} /></IconButton>
      </span>
    </div>
  );
}

// ───────────── Panneau latéral et fenêtres ─────────────
// Le défilement de la page est bloqué tant qu'au moins un panneau ou une fenêtre est ouvert.
// On compte les ouvertures : deux fenêtres empilées qui se ferment dans le désordre ne laissent pas la page bloquée.
let scrollLocks = 0;
const lockScroll = () => { if (scrollLocks++ === 0) document.body.style.overflow = "hidden"; };
const unlockScroll = () => { scrollLocks = Math.max(0, scrollLocks - 1); if (scrollLocks === 0) document.body.style.overflow = ""; };

function useOverlay(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); close.current(); } };
    document.addEventListener("keydown", key);
    lockScroll();
    ref.current?.focus();
    return () => { document.removeEventListener("keydown", key); unlockScroll(); before?.focus?.(); };
  }, [open]);
  return ref;
}
export function Drawer({ open, onClose, title, subtitle, children, footer, wide }: { open: boolean; onClose: () => void; title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useOverlay(open, onClose);
  const id = useId();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 animate-in bg-brand-950/40" onClick={onClose} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={cx("relative flex h-full w-full animate-slide flex-col bg-white shadow-pop outline-none", wide ? "max-w-[760px]" : "max-w-[520px]")}>
        <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-4">
          <div className="min-w-0"><h2 id={id} className="font-display text-[19px] leading-snug font-semibold text-ink">{title}</h2>{subtitle && <div className="mt-0.5 text-[13.5px] text-muted">{subtitle}</div>}</div>
          <IconButton label="Fermer" onClick={onClose}><X size={18} /></IconButton>
        </div>
        <div className="scroll-thin flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-mist/60 px-6 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}
export function Modal({ open, onClose, title, children, footer, width = 460 }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; width?: number }) {
  const ref = useOverlay(open, onClose);
  const id = useId();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 animate-in bg-brand-950/45" onClick={onClose} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className="relative max-h-[90vh] w-full animate-up overflow-y-auto rounded-2xl bg-white shadow-pop outline-none" style={{ maxWidth: width }}>
        <div className="px-6 pt-5 pb-1"><h2 id={id} className="font-display text-[19px] font-semibold text-ink">{title}</h2></div>
        <div className="px-6 py-3 text-[14.5px] text-muted">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 px-6 pt-2 pb-5">{footer}</div>}
      </div>
    </div>
  );
}

// ───────────── Messages et confirmations ─────────────
type Ask = { title: string; text?: ReactNode; confirm: string; danger?: boolean; reason?: { label: string; placeholder?: string; min?: number }; run: (reason: string) => Promise<unknown>; done?: string };
const Feedback = createContext<{ say: (text: string, tone?: "ok" | "danger") => void; ask: (a: Ask) => void }>({ say: () => {}, ask: () => {} });
export const useFeedback = () => useContext(Feedback);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; text: string; tone: "ok" | "danger" }[]>([]);
  const [asking, setAsking] = useState<Ask | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const say = useCallback((text: string, tone: "ok" | "danger" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "danger" ? 7000 : 3800);
  }, []);
  const ask = useCallback((a: Ask) => { setReason(""); setError(null); setAsking(a); }, []);
  const min = asking?.reason?.min ?? 5;
  const confirm = async () => {
    if (!asking) return;
    setBusy(true); setError(null);
    try { await asking.run(reason.trim()); if (asking.done) say(asking.done); setAsking(null); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <Feedback.Provider value={{ say, ask }}>
      {children}
      <Modal open={!!asking} onClose={() => !busy && setAsking(null)} title={asking?.title ?? ""} footer={<><Button variant="secondary" onClick={() => setAsking(null)} disabled={busy}>Annuler</Button><Button variant={asking?.danger ? "danger" : "primary"} loading={busy} disabled={!!asking?.reason && reason.trim().length < min} onClick={confirm}>{asking?.confirm}</Button></>}>
        {asking?.text}
        {asking?.reason && <Field label={asking.reason.label} className="mt-4" hint={`${min} caractères au minimum.`}><Textarea autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder={asking.reason.placeholder} maxLength={300} /></Field>}
        {error && <p role="alert" className="mt-3 text-[14px] font-medium text-danger">{error}</p>}
      </Modal>
      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => <div key={t.id} className={cx("pointer-events-auto animate-up rounded-xl px-4 py-3 text-[14px] font-medium text-white shadow-pop", t.tone === "ok" ? "bg-brand-900" : "bg-danger")}>{t.text}</div>)}
      </div>
    </Feedback.Provider>
  );
}

// ───────────── Image ─────────────
export function ImageField({ value, onChange, label = "Image", ratio = "16/9", compact }: { value: string | null | undefined; onChange: (url: string | null) => void; label?: string; ratio?: string; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true); setError(null);
    try { onChange(await uploadImage(file)); } catch (e) { setError((e as Error).message); } finally { setBusy(false); if (input.current) input.current.value = ""; }
  };
  return (
    <div>
      <span className="mb-1.5 block text-[13.5px] font-semibold text-ink">{label}</span>
      <div className="flex items-start gap-3">
        <div className={cx("relative shrink-0 overflow-hidden rounded-xl border border-line bg-mist", compact ? "w-24" : "w-44")} style={{ aspectRatio: ratio }}>
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[12.5px] text-faint">Aucune image</span>}
          {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><CircleNotch size={22} className="animate-spin text-brand-600" /></span>}
        </div>
        <div className="space-y-2">
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <Button variant="secondary" size="sm" icon={<UploadSimple size={15} />} onClick={() => input.current?.click()} disabled={busy}>{value ? "Remplacer" : "Choisir une image"}</Button>
          {value && <Button variant="dangerSoft" size="sm" onClick={() => onChange(null)}>Retirer</Button>}
          {!compact && <p className="text-[12.5px] leading-snug text-muted">JPG, PNG ou WebP, 12 Mo au plus.<br />L'image est redimensionnée automatiquement.</p>}
          {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
        </div>
      </div>
    </div>
  );
}

/** Ligne « libellé : valeur » des fiches de détail. */
export const Info = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-line/70 py-2.5 text-[14px] last:border-0">
    <dt className="shrink-0 text-muted">{label}</dt>
    <dd className="min-w-0 text-right font-medium break-words text-ink">{children}</dd>
  </div>
);
