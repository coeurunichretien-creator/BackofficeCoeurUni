"use client";
import { ArrowDown, ArrowUp, Plus, Question, Trash } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Guard } from "@/components/shell";
import { Badge, Button, Drawer, Empty, Field, IconButton, Input, PageHeader, Panel, Rows, Select, Switch, Table, useFeedback, type Col } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { useSettings } from "@/lib/config";
import { cx, plural } from "@/lib/format";

type Q = { q: string; options: string[]; answer: number; why: string };
type Quiz = { id?: string; title: string; level: string; theme: string; position: number; published: boolean; questions: Q[] };
const NEWQ = (): Q => ({ q: "", options: ["", ""], answer: 0, why: "" });

function Form({ id, levels, onDone }: { id: string | null; levels: string[]; onDone: () => void }) {
  const { say, ask } = useFeedback();
  const [f, setF] = useState<Quiz | null>(id ? null : { title: "", level: levels[0] ?? "Débutant", theme: "", position: 0, published: true, questions: [NEWQ()] });
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (id) api("GET", `/quizzes/${id}`).then((q) => setF({ ...q, questions: q.questions.map((x: Q) => ({ q: x.q, options: x.options, answer: x.answer, why: x.why })) })).catch((e) => say(e.message, "danger")); }, [id, say]);
  if (!f) return <Rows />;
  const setQ = (i: number, p: Partial<Q>) => setF({ ...f, questions: f.questions.map((x, n) => (n === i ? { ...x, ...p } : x)) });
  const moveQ = (i: number, by: number) => { const a = [...f.questions]; [a[i], a[i + by]] = [a[i + by], a[i]]; setF({ ...f, questions: a }); };
  const problem = f.title.trim().length < 3 ? "Donnez un titre au quiz." : !f.questions.length ? "Ajoutez au moins une question." : f.questions.findIndex((x) => x.q.trim().length < 5 || x.options.some((o) => !o.trim())) + 1 ? `Complétez la question ${f.questions.findIndex((x) => x.q.trim().length < 5 || x.options.some((o) => !o.trim())) + 1} et toutes ses réponses.` : null;
  const save = async () => {
    setBusy(true);
    const { id: _id, ...data } = f; void _id;
    try { await api(id ? "PUT" : "POST", id ? `/quizzes/${id}` : "/quizzes", data); say("Quiz enregistré."); onDone(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <Field label="Titre"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={120} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Niveau"><Select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>{[...new Set([...levels, f.level])].map((l) => <option key={l}>{l}</option>)}</Select></Field>
        <Field label="Thème"><Input value={f.theme} onChange={(e) => setF({ ...f, theme: e.target.value })} placeholder="Évangiles" maxLength={80} /></Field>
        <Field label="Ordre d'affichage"><Input type="number" value={f.position} onChange={(e) => setF({ ...f, position: +e.target.value || 0 })} /></Field>
      </div>
      <Switch label="Publié" checked={f.published} onChange={(published) => setF({ ...f, published })} />
      <h3 className="border-t border-line pt-4 font-display text-[17px] font-semibold">{plural(f.questions.length, "question")}</h3>
      <ol className="space-y-4">
        {f.questions.map((x, i) => (
          <li key={i} className="rounded-xl border border-line p-4">
            <div className="mb-3 flex items-center justify-between"><span className="font-display font-semibold text-brand-700">Question {i + 1}</span><span className="flex"><IconButton label="Monter" disabled={i === 0} onClick={() => moveQ(i, -1)}><ArrowUp size={16} /></IconButton><IconButton label="Descendre" disabled={i === f.questions.length - 1} onClick={() => moveQ(i, 1)}><ArrowDown size={16} /></IconButton><IconButton label="Supprimer la question" onClick={() => setF({ ...f, questions: f.questions.filter((_, n) => n !== i) })}><Trash size={16} /></IconButton></span></div>
            <Input value={x.q} onChange={(e) => setQ(i, { q: e.target.value })} placeholder="Qui a baptisé Jésus ?" maxLength={300} aria-label={`Texte de la question ${i + 1}`} />
            <p className="mt-3 mb-1.5 text-[13px] text-muted">Réponses proposées. Cochez la bonne.</p>
            <div className="space-y-2">
              {x.options.map((o, n) => (
                <div key={n} className="flex items-center gap-2">
                  <input type="radio" name={`answer-${i}`} checked={x.answer === n} onChange={() => setQ(i, { answer: n })} aria-label={`La réponse ${n + 1} est la bonne`} className="h-4 w-4 shrink-0 accent-[#6a40b0]" />
                  <Input value={o} onChange={(e) => setQ(i, { options: x.options.map((v, k) => (k === n ? e.target.value : v)) })} maxLength={160} aria-label={`Réponse ${n + 1}`} className={cx(x.answer === n && "border-ok bg-ok-50/50")} />
                  <IconButton label="Retirer cette réponse" disabled={x.options.length <= 2} onClick={() => setQ(i, { options: x.options.filter((_, k) => k !== n), answer: x.answer === n ? 0 : x.answer > n ? x.answer - 1 : x.answer })}><Trash size={15} /></IconButton>
                </div>
              ))}
            </div>
            {x.options.length < 6 && <button className="mt-2 text-[13.5px] font-semibold text-brand-700 hover:underline" onClick={() => setQ(i, { options: [...x.options, ""] })}>Ajouter une réponse</button>}
            <Field label="Explication affichée après la réponse" className="mt-3"><Input value={x.why} onChange={(e) => setQ(i, { why: e.target.value })} maxLength={500} /></Field>
          </li>
        ))}
      </ol>
      {f.questions.length < 60 && <Button variant="secondary" icon={<Plus size={16} />} onClick={() => setF({ ...f, questions: [...f.questions, NEWQ()] })}>Ajouter une question</Button>}
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Button loading={busy} disabled={!!problem} onClick={save}>Enregistrer le quiz</Button>
        {problem && <span className="text-[13.5px] text-muted">{problem}</span>}
        {id && <Button variant="dangerSoft" className="ml-auto" onClick={() => ask({ title: `Supprimer « ${f.title} » ?`, text: "Les scores des membres sur ce quiz sont supprimés aussi.", confirm: "Supprimer", danger: true, run: async () => { await api("DELETE", `/quizzes/${id}`); onDone(); }, done: "Quiz supprimé." })}>Supprimer</Button>}
      </div>
    </div>
  );
}

function Quizzes() {
  const s = useSettings();
  const { data, error, loading, reload } = useApi<{ items: any[] }>("/quizzes");
  const [open, setOpen] = useState<string | null | undefined>(undefined);
  const cols: Col<any>[] = [
    { head: "Quiz", cell: (q) => <div><p className="font-semibold">{q.title}</p><p className="text-[13px] text-muted">{q.theme}</p></div> },
    { head: "Niveau", cell: (q) => <Badge>{q.level}</Badge> },
    { head: "Questions", align: "right", cell: (q) => q.questions },
    { head: "Joueurs", align: "right", cell: (q) => q.players },
    { head: "État", cell: (q) => q.published ? (q.questions ? <Badge tone="ok">Publié</Badge> : <Badge tone="warn">Sans question</Badge>) : <Badge tone="warn">Non publié</Badge> },
  ];
  return (
    <>
      <PageHeader title="Quiz" description="Les réponses sont corrigées par le serveur : l'application ne reçoit jamais la bonne réponse à l'avance."><Button icon={<Plus size={16} weight="bold" />} onClick={() => setOpen(null)}>Nouveau quiz</Button></PageHeader>
      <Panel><Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={(q) => setOpen(q.id)} empty={<Empty icon={<Question size={24} />} title="Aucun quiz" action={<Button onClick={() => setOpen(null)}>Nouveau quiz</Button>} />} /></Panel>
      <Drawer wide open={open !== undefined} onClose={() => setOpen(undefined)} title={open ? "Modifier le quiz" : "Nouveau quiz"}>{open !== undefined && <Form key={open ?? "new"} id={open} levels={s?.lists.quizLevels ?? []} onDone={() => { setOpen(undefined); reload(); }} />}</Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["content"]}><Quizzes /></Guard>; }
