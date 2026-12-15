"use client";
import { UsersThree } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Certified, Flagged, Premium, UserStatus, motivationLabels } from "@/components/labels";
import { Guard } from "@/components/shell";
import { Avatar, Badge, Empty, PageHeader, Pager, Panel, Search, Select, Table, type Col } from "@/components/ui";
import { qs, useApi } from "@/lib/api";
import { useSettings } from "@/lib/config";
import { ago, day } from "@/lib/format";

type Row = { id: string; email: string; name: string; photoUrl: string | null; gender: string | null; age: number | null; country: string | null; city: string | null; status: string; certification: string; premium: boolean; pro: boolean; boosted: boolean; flagged: boolean; emailVerified: boolean; motivations: string[]; dating: boolean; createdAt: string; lastSeenAt: string | null };

function Members() {
  const router = useRouter();
  const [f, setF] = useState({ q: "", status: "", offer: "", certification: "", gender: "", motivation: "", dating: "", flagged: "", sort: "recent", page: 1 });
  const labels = motivationLabels(useSettings());
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, page: 1, ...p }));
  const { data, error, loading, reload } = useApi<{ total: number; items: Row[] }>(`/users${qs({ ...f, flagged: f.flagged === "1" })}`);
  const cols: Col<Row>[] = [
    { head: "Membre", cell: (u) => <div className="flex items-center gap-3"><Avatar name={u.name} url={u.photoUrl} /><div className="min-w-0"><p className="truncate font-semibold text-ink">{u.name}</p><p className="truncate text-[13px] text-muted">{u.email}</p></div></div> },
    { head: "Profil", cell: (u) => u.gender ? <span className="text-muted">{u.gender === "FEMME" ? "Femme" : "Homme"}, {u.age} ans<br /><span className="text-[13px]">{u.city}, {u.country}</span></span> : <span className="text-faint">Profil non créé</span> },
    { head: "Motivations", cell: (u) => u.gender ? <div className="max-w-[24ch]"><span className="text-[13.5px] text-muted">{u.motivations.map((m) => labels[m] ?? m).join(", ") || "—"}</span>{!u.dating && <span className="mt-0.5 block"><Badge>Hors rencontres</Badge></span>}</div> : <span className="text-faint">—</span> },
    { head: "État", cell: (u) => <div className="flex flex-wrap gap-1"><UserStatus status={u.status} />{!u.emailVerified && <Badge>E-mail non confirmé</Badge>}{u.flagged && <Flagged />}</div> },
    { head: "Offres", cell: (u) => <div className="flex flex-wrap gap-1">{u.premium && <Premium />}{u.pro && <Badge tone="brand">Pro</Badge>}{u.boosted && <Badge>Boost</Badge>}{u.certification === "CERTIFIED" && <Certified />}</div> },
    { head: "Inscrit le", cell: (u) => <span className="whitespace-nowrap text-muted">{day(u.createdAt)}</span> },
    { head: "Vu", cell: (u) => <span className="whitespace-nowrap text-muted">{ago(u.lastSeenAt)}</span> },
  ];
  return (
    <>
      <PageHeader title="Membres" description="Recherchez un membre par nom, e-mail, ville ou code de parrainage." />
      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <Search value={f.q} onChange={(q) => set({ q })} placeholder="Nom, e-mail, ville, code" />
          <Select aria-label="État du compte" value={f.status} onChange={(e) => set({ status: e.target.value })} className="w-auto"><option value="">Tous les comptes</option><option value="ACTIVE">Actifs</option><option value="SUSPENDED">Suspendus</option><option value="BANNED">Fermés</option><option value="DELETED">Supprimés</option></Select>
          <Select aria-label="Offre" value={f.offer} onChange={(e) => set({ offer: e.target.value })} className="w-auto"><option value="">Toutes les offres</option><option value="premium">Premium</option><option value="pro">Pro</option><option value="boost">Boost en cours</option></Select>
          <Select aria-label="Certification" value={f.certification} onChange={(e) => set({ certification: e.target.value })} className="w-auto"><option value="">Certifiés ou non</option><option value="CERTIFIED">Certifiés</option><option value="PENDING">Certification en attente</option><option value="NONE">Non certifiés</option></Select>
          <Select aria-label="Genre" value={f.gender} onChange={(e) => set({ gender: e.target.value })} className="w-auto"><option value="">Femmes et hommes</option><option value="FEMME">Femmes</option><option value="HOMME">Hommes</option></Select>
          <Select aria-label="Motivation" value={f.motivation} onChange={(e) => set({ motivation: e.target.value })} className="w-auto"><option value="">Toutes les motivations</option>{Object.entries(labels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</Select>
          <Select aria-label="Rencontres" value={f.dating} onChange={(e) => set({ dating: e.target.value })} className="w-auto"><option value="">Rencontres ou non</option><option value="yes">Dans les rencontres</option><option value="no">Hors rencontres</option></Select>
          <Select aria-label="Surveillance" value={f.flagged} onChange={(e) => set({ flagged: e.target.value })} className="w-auto"><option value="">Tous</option><option value="1">À surveiller</option></Select>
          <Select aria-label="Tri" value={f.sort} onChange={(e) => set({ sort: e.target.value })} className="ml-auto w-auto"><option value="recent">Inscrits récemment</option><option value="active">Vus récemment</option></Select>
        </div>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={(u) => router.push(`/admin/membres/${u.id}`)} empty={<Empty icon={<UsersThree size={24} />} title="Aucun membre ne correspond" text="Modifiez la recherche ou retirez un filtre." />} />
        {data && <Pager page={f.page} size={25} total={data.total} onPage={(page) => setF((x) => ({ ...x, page }))} />}
      </Panel>
    </>
  );
}
export default function Page() { return <Guard perms={["users.read"]}><Members /></Guard>; }
