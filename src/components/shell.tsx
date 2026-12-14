"use client";
import { EnvelopeSimple, BookOpenText, CalendarStar, ChartLineUp, ClipboardText, CreditCard, Flag, Gear, ImagesSquare, List, Megaphone, PlayCircle, Question, SealCheck, SignOut, Sun, Tag, UserCircle, UsersThree, UsersFour, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, session } from "@/lib/api";
import { cx } from "@/lib/format";
import { FeedbackProvider, Wordmark } from "./ui";

export type Admin = { id: string; email: string; name: string; role: string; roleLabel: string; permissions: string[]; mustChange: boolean };
const AdminCtx = createContext<{ admin: Admin; can: (...p: string[]) => boolean; todo: Todo; refreshTodo: () => void }>(null!);
export const useAdmin = () => useContext(AdminCtx);
type Todo = { certifications: number; reports: number; events: number };

type Item = { href: string; label: string; icon: ReactNode; perms: string[]; count?: keyof Todo };
const NAV: { title: string | null; items: Item[] }[] = [
  { title: null, items: [{ href: "/admin", label: "Tableau de bord", icon: <ChartLineUp size={19} />, perms: ["stats"] }] },
  { title: "Communauté", items: [
    { href: "/admin/membres", label: "Membres", icon: <UsersThree size={19} />, perms: ["users.read"] },
    { href: "/admin/certifications", label: "Certifications", icon: <SealCheck size={19} />, perms: ["certifications"], count: "certifications" },
    { href: "/admin/signalements", label: "Signalements", icon: <Flag size={19} />, perms: ["moderation"], count: "reports" },
    { href: "/admin/publications", label: "Publications", icon: <ImagesSquare size={19} />, perms: ["moderation"] },
  ] },
  { title: "Contenus", items: [
    { href: "/admin/pensees", label: "Pensées du jour", icon: <Sun size={19} />, perms: ["content"] },
    { href: "/admin/fiches", label: "Fiches bibliques", icon: <BookOpenText size={19} />, perms: ["content"] },
    { href: "/admin/quiz", label: "Quiz", icon: <Question size={19} />, perms: ["content"] },
    { href: "/admin/videos", label: "Vidéos", icon: <PlayCircle size={19} />, perms: ["content"] },
    { href: "/admin/evenements", label: "Événements", icon: <CalendarStar size={19} />, perms: ["events"], count: "events" },
  ] },
  { title: "Commerce", items: [
    { href: "/admin/offres", label: "Offres et prix", icon: <Tag size={19} />, perms: ["commerce"] },
    { href: "/admin/paiements", label: "Paiements", icon: <CreditCard size={19} />, perms: ["payments"] },
  ] },
  { title: "Administration", items: [
    { href: "/admin/messages", label: "Messages aux membres", icon: <Megaphone size={19} />, perms: ["broadcasts"] },
    { href: "/admin/attente", label: "Liste d'attente", icon: <EnvelopeSimple size={19} />, perms: ["stats", "broadcasts"] },
    { href: "/admin/reglages", label: "Réglages", icon: <Gear size={19} />, perms: ["settings", "commerce"] },
    { href: "/admin/equipe", label: "Équipe", icon: <UsersFour size={19} />, perms: ["admins"] },
    { href: "/admin/journal", label: "Journal", icon: <ClipboardText size={19} />, perms: ["audit"] },
  ] },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [todo, setTodo] = useState<Todo>({ certifications: 0, reports: 0, events: 0 });
  const [menu, setMenu] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => { api<Admin>("GET", "/auth/me").then(setAdmin).catch((e) => setFailed(e.message)); }, []);
  const refreshTodo = () => { if (admin?.permissions.includes("stats")) api("GET", "/dashboard?days=7").then((d) => setTodo(d.todo)).catch(() => {}); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refreshTodo, [admin, path]);
  useEffect(() => setMenu(false), [path]);

  if (!admin) return (
    <div className="grid min-h-screen place-items-center bg-mist px-6 text-center">
      {failed ? <div><p className="font-display text-lg font-semibold">Le back-office ne peut pas s'ouvrir</p><p className="mt-1 text-muted">{failed}</p><button onClick={() => location.reload()} className="mt-4 font-semibold text-brand-700 underline">Réessayer</button></div> : <Wordmark className="animate-pulse text-brand-700" size={24} />}
    </div>
  );
  const can = (...p: string[]) => p.some((x) => admin.permissions.includes(x));
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  const logout = async () => { await session("logout").catch(() => {}); window.location.href = "/admin/connexion"; };

  const sidebar = (
    <nav aria-label="Navigation du back-office" className="flex h-full flex-col bg-brand-900 text-[#cdbfe8]">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link href="/admin" className="text-white"><Wordmark size={19} /></Link>
        <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10 lg:hidden" aria-label="Fermer le menu" onClick={() => setMenu(false)}><X size={18} /></button>
      </div>
      <div className="scroll-thin flex-1 space-y-3.5 overflow-y-auto px-3 pt-1 pb-4">
        {NAV.map((g) => {
          const items = g.items.filter((i) => can(...i.perms));
          if (!items.length) return null;
          return (
            <div key={g.title ?? "top"}>
              {g.title && <p className="mb-1 px-3 text-[12px] font-semibold text-[#9886bd]">{g.title}</p>}
              <ul className="space-y-0.5">
                {items.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={active(i.href) ? "page" : undefined} className={cx("flex h-[33px] items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium transition-colors", active(i.href) ? "bg-white/14 text-white" : "hover:bg-white/7 hover:text-white")}>
                      {i.icon}
                      <span className="flex-1 truncate">{i.label}</span>
                      {i.count && todo[i.count] > 0 && <span className="tnum grid h-5 min-w-5 place-items-center rounded-full bg-white px-1.5 text-[12px] font-bold text-brand-800" aria-label={`${todo[i.count]} à traiter`}>{todo[i.count]}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="shrink-0 border-t border-white/10 p-3">
        <Link href="/admin/compte" className={cx("flex items-center gap-2.5 rounded-[10px] px-3 py-2 transition-colors hover:bg-white/7", active("/admin/compte") && "bg-white/14")}>
          <UserCircle size={26} className="shrink-0 text-white" />
          <span className="min-w-0"><span className="block truncate text-[14px] font-semibold text-white">{admin.name}</span><span className="block truncate text-[12.5px]">{admin.roleLabel}</span></span>
        </Link>
        <button onClick={logout} className="mt-1 flex h-9 w-full items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-white/7 hover:text-white"><SignOut size={18} />Se déconnecter</button>
      </div>
    </nav>
  );

  return (
    <AdminCtx.Provider value={{ admin, can, todo, refreshTodo }}>
      <FeedbackProvider>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:font-semibold">Aller au contenu</a>
        <div className="min-h-screen bg-mist lg:pl-[252px]">
          <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] lg:block">{sidebar}</aside>
          {menu && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 animate-in bg-brand-950/50" onClick={() => setMenu(false)} /><aside className="relative h-full w-[280px] max-w-[86vw]">{sidebar}</aside></div>}
          <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
            <button className="grid h-10 w-10 place-items-center rounded-lg text-ink hover:bg-brand-50" aria-label="Ouvrir le menu" onClick={() => setMenu(true)}><List size={22} /></button>
            <Wordmark className="text-brand-800" size={18} />
            <span className="w-10" />
          </div>
          <main id="contenu" className="mx-auto max-w-[1220px] px-4 py-6 sm:px-7 sm:py-8">
            {admin.mustChange && !path.startsWith("/admin/compte") && <Link href="/admin/compte" className="mb-5 block rounded-xl border border-warn/30 bg-warn-50 px-4 py-3 text-[14px] font-medium text-warn">Votre mot de passe est provisoire. Choisissez le vôtre maintenant.</Link>}
            {children}
          </main>
        </div>
      </FeedbackProvider>
    </AdminCtx.Provider>
  );
}

/** Affiche une page seulement si le rôle y donne droit. */
export function Guard({ perms, children }: { perms: string[]; children: ReactNode }) {
  const { can } = useAdmin();
  if (!can(...perms)) return <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center"><p className="font-display text-[17px] font-semibold">Cette page n'est pas ouverte à votre rôle</p><p className="mt-1 text-[14px] text-muted">Demandez l'accès à un super administrateur.</p></div>;
  return <>{children}</>;
}
