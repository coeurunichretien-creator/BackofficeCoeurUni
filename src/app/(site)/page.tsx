import { CalendarBlank, ChatsCircle, Crown, Eye, Flag, Heart, MapPin, SealCheck, ShieldCheck, Sliders } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import type { CSSProperties } from "react";
import { GetApp } from "@/components/site/get-app";
import { Motion } from "@/components/site/motion";
import { Mark } from "@/components/ui";
import { siteData } from "@/lib/site";

export const revalidate = 60;

const v = (o: Record<string, string | number>) => o as CSSProperties;
const PILLARS = [
  { id: "rencontre", img: "/img/rencontre.jpg", alt: "Un couple chrétien souriant", bg: "bg-[#6a40b0]", soft: "text-white/75", line: "border-white/20", title: "Rencontrer quelqu'un qui partage votre foi", text: "Chaque profil dit ce qui compte vraiment : la confession, la pratique, le projet de mariage et son échéance. Vous savez à qui vous parlez avant le premier message.", points: ["Des profils pensés pour le mariage, pas pour passer le temps", "La conversation s'ouvre quand l'intérêt est réciproque", "Des filtres par confession, pays, ville et projet de vie"] },
  { id: "communaute", img: "/img/communaute.jpg", alt: "Un groupe d'amis réunis après un culte", bg: "bg-[#f6ecd2] text-ink", soft: "text-[#5d5340]", line: "border-ink/15", title: "Une communauté, même avant de trouver l'amour", text: "Publiez un témoignage, confiez une intention de prière, répondez « Amen » à celle d'un autre. Les événements chrétiens près de chez vous se réservent en quelques gestes.", points: ["Témoignages, prières écrites ou audio, stories", "Concerts, veillées, retraites et rencontres de célibataires", "Billets payés par Mobile Money ou par carte"] },
  { id: "foi", img: "/img/foi.jpg", alt: "Une jeune femme en prière devant sa bible", bg: "bg-[#241440]", soft: "text-white/70", line: "border-white/15", title: "De quoi nourrir votre foi chaque jour", text: "Une pensée du jour vous attend chaque matin. Des fiches préparent au couple chrétien, des quiz font réviser la Bible, des prédications se regardent quand vous avez dix minutes.", points: ["Un verset et une méditation, tous les jours de l'année", "Des fiches sur les fiançailles, la prière à deux, la famille", "Des quiz bibliques de tous niveaux"] },
];
const PROFILES = [
  ["f1", "Grâce", 27, "Abidjan", "Évangélique"], ["m1", "Samuel", 31, "Dakar", "Catholique"], ["f2", "Esther", 29, "Douala", "Protestante"], ["m2", "David", 33, "Lomé", "Évangélique"],
  ["f4", "Ruth", 26, "Kinshasa", "Catholique"], ["m3", "Joël", 30, "Cotonou", "Pentecôtiste"], ["f6", "Naomi", 28, "Paris", "Protestante"], ["m5", "Élie", 34, "Montréal", "Catholique"],
] as const;
const TRUST = [
  { icon: SealCheck, title: "Des comptes certifiés", text: "Un membre peut prouver son identité avec une pièce et un selfie. Notre équipe vérifie chaque demande à la main, et un badge le signale sur son profil." },
  { icon: Flag, title: "Un signalement en deux gestes", text: "Profil douteux, propos déplacés, demande d'argent : chaque signalement est lu par un modérateur, qui peut suspendre ou fermer un compte." },
  { icon: ShieldCheck, title: "Vos données restent les vôtres", text: "Vos documents de certification ne sont jamais publics. Vous pouvez supprimer votre compte et vos données à tout moment, depuis l'application." },
];
const PREMIUM = [
  { icon: Eye, text: "Voir qui vous a liké" },
  { icon: Heart, text: "Liker sans limite quotidienne" },
  { icon: Sliders, text: "Filtrer plus finement les profils" },
  { icon: ChatsCircle, text: "Confier plus d'intentions de prière" },
];
const WORDS_A = ["Rencontre", "Prière", "Mariage", "Louange", "Fidélité", "Famille"];
const WORDS_B = ["Communauté", "Foi", "Témoignages", "Événements", "Espérance", "Amen"];
const eventDay = (d: string) => { const t = new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); return t[0].toUpperCase() + t.slice(1); };
const H2 = "site-display text-[clamp(2.6rem,6.4vw,5.4rem)]";

function Strip({ words, className, rev, t }: { words: string[]; className: string; rev?: boolean; t: string }) {
  const run = (hidden: boolean) => words.map((w) => <span key={w + hidden} aria-hidden={hidden || undefined}>{w}<i aria-hidden>✦</i></span>);
  return (
    <div className={`overflow-hidden py-3 site-display text-[clamp(1.7rem,3.6vw,3rem)] leading-none ${className}`}>
      <div className={`strip ${rev ? "strip--rev" : ""}`} style={v({ "--t": t })}>{run(false)}{run(true)}{run(true)}{run(true)}</div>
    </div>
  );
}

export default async function Home() {
  const { site, stores, thought, events } = await siteData();
  const parts = site.heroTitle.replace(/\.$/, "").split(/,\s*/);
  const big = parts.length > 1 ? parts.slice(0, -1) : parts, tail = parts.length > 1 ? parts[parts.length - 1] : "";
  const words = thought ? thought.verse.split(/\s+/) : [];
  return (
    <>
      <Motion />

      {/* ───────── Héros ───────── */}
      <section className="relative overflow-hidden pt-[76px]" style={v({ "--x": "71%", "--y": "20%" })}>
        <div aria-hidden className="glow" /><div aria-hidden className="rays" /><div aria-hidden className="dust" /><div aria-hidden className="dust dust--slow" /><div aria-hidden className="grain" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pt-10 pb-24 sm:px-8 lg:min-h-[calc(100dvh-76px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pt-6 lg:pb-20">
          <div>
            <h1 aria-label={site.heroTitle}>
              {big.map((line, i) => <span key={i} aria-hidden className="hero-line site-display text-[clamp(3.3rem,7.3vw,6.5rem)]" style={v({ "--n": i })}><span className="site-lightText inline-block">{line}{i < big.length - 1 || tail ? "," : ""}</span></span>)}
              {tail && <span aria-hidden className="hero-line mt-5 !whitespace-normal" style={v({ "--n": big.length })}><span className="font-verse text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.05] text-[#ffd98a] italic">{tail}.</span></span>}
            </h1>
            <p className="hero-rise mt-7 max-w-[44ch] text-[19px] leading-[1.55] text-white/75" style={v({ "--n": big.length + 1 })}>{site.heroText}</p>
            <div className="hero-rise mt-9" style={v({ "--n": big.length + 2 })}><GetApp stores={stores} dark id="email-haut" /></div>
          </div>

          <div className="hero-visual relative mx-auto w-full max-w-[430px]">
            <div data-tilt className="tilt relative">
              <div aria-hidden className="orbit orbit--1" /><div aria-hidden className="orbit orbit--2" />
              <div className="arch relative aspect-[3/4]">
                <Image src="/img/rencontre.jpg" alt="Un couple chrétien souriant, assis côte à côte" fill priority sizes="(min-width: 1024px) 430px, 88vw" className="object-cover" />
              </div>
              <div aria-hidden className="seal-wrap absolute -bottom-9 -left-7 size-[148px] sm:-left-14 sm:size-[172px]" style={{ transform: "translateZ(60px)" }}>
                <svg viewBox="0 0 200 200" className="seal size-full">
                  <circle cx="100" cy="100" r="99" fill="#0d0719" stroke="#ffd98a" strokeOpacity=".5" />
                  <defs><path id="rond" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs>
                  <text fill="#ffe9b8" fontSize="17.5" letterSpacing="3.2" className="site-display"><textPath href="#rond">Deux cœurs ✦ une même foi ✦ un chemin vers le mariage ✦</textPath></text>
                </svg>
                <span className="absolute inset-0 grid place-items-center text-[#ffd98a]"><Mark size={34} /></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Bandeaux croisés ───────── */}
      <div aria-hidden className="relative z-10 -my-6 py-10">
        <div className="-mx-6 rotate-[-2.2deg] bg-[#8055c7] text-white"><Strip words={WORDS_A} className="" t="34s" /></div>
        <div className="-mx-6 -mt-3 rotate-[1.6deg] bg-[#ffd98a] text-[#21153a]"><Strip words={WORDS_B} className="" rev t="42s" /></div>
      </div>

      {/* ───────── Profils en rotation ───────── */}
      <section aria-labelledby="profils-titre" className="relative overflow-hidden px-5 pt-24 pb-10 sm:px-8 lg:pt-32">
        <div className="mx-auto max-w-[1240px] text-center">
          <h2 id="profils-titre" data-reveal="tip" className={`${H2} site-lightText mx-auto max-w-[14ch]`}>Des célibataires qui veulent s'engager</h2>
          <p data-reveal="up" className="mx-auto mt-5 max-w-[52ch] text-white/70">Ici, tout le monde cherche la même chose : une relation sérieuse, bâtie sur la foi, qui mène au mariage.</p>
        </div>
        <div data-reveal="up" className="cyl mt-16">
          <div className="cyl-tilt">
            <div className="cyl-ring">
              {PROFILES.map(([img, name, age, city, confession], i) => (
                <figure key={img} className="cyl-card" style={v({ "--i": i })}>
                  <Image src={`/img/p/${img}.jpg`} alt="" fill sizes="232px" className="object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0d0719] via-[#0d0719]/80 to-transparent p-4 pt-12 text-left">
                    <p className="flex items-center gap-1.5 font-display text-[18px] leading-tight font-semibold">{name}, {age} ans{i % 3 === 0 && <SealCheck size={17} weight="fill" className="text-[#ffd98a]" />}</p>
                    <p className="text-[14px] text-white/70">{city}</p>
                    <p className="mt-2 inline-block rounded-full bg-white/14 px-2.5 py-0.5 text-[13px] font-medium backdrop-blur">{confession}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
        <p className="relative mt-16 text-center text-[14px] text-white/45">Profils d'exemple, pour illustrer l'application.</p>
      </section>

      {/* ───────── Trois piliers, cartes empilées ───────── */}
      <div className="mx-auto max-w-[1240px] px-5 pt-16 pb-24 sm:px-8 lg:pb-32">
        {PILLARS.map((p, i) => (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-titre`} data-stack data-scroll className={`stack-card mb-8 grid scroll-mt-20 items-center gap-8 overflow-hidden rounded-[36px] p-6 shadow-[0_-30px_60px_-30px_rgb(0_0_0/0.7)] sm:p-10 lg:min-h-[560px] lg:grid-cols-2 lg:gap-14 lg:p-14 ${p.bg}`} style={v({ "--i": i, "--dir": i % 2 ? -1 : 1 })}>
            <div className={i % 2 ? "lg:order-2" : ""}>
              <div className="stack-img relative aspect-[5/4] overflow-hidden rounded-[26px]">
                <Image src={p.img} alt={p.alt} fill sizes="(min-width: 1024px) 540px, 88vw" className={`object-cover ${p.id === "rencontre" ? "object-[50%_22%]" : ""}`} />
              </div>
            </div>
            <div>
              <h2 id={`${p.id}-titre`} className="site-display max-w-[17ch] text-[clamp(2.1rem,4vw,3.5rem)]">{p.title}</h2>
              <p className={`mt-5 max-w-[50ch] ${p.soft}`}>{p.text}</p>
              <ul className="mt-6">
                {p.points.map((t) => <li key={t} className={`border-t py-3 text-[16.5px] font-medium ${p.line}`}>{t}</li>)}
              </ul>
            </div>
          </section>
        ))}
      </div>

      {/* ───────── La pensée du jour ───────── */}
      {thought && (
        <section aria-labelledby="pensee-titre" data-scroll className="relative overflow-hidden" style={v({ "--x": "50%", "--y": "-4%" })}>
          <Image src="/img/bible.jpg" alt="" fill sizes="100vw" className="object-cover opacity-30" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#0d0719] via-[#0d0719]/70 to-[#0d0719]" />
          <div aria-hidden className="glow" /><div aria-hidden className="rays" /><div aria-hidden className="dust" />
          <figure className="relative mx-auto max-w-[1000px] px-5 py-28 text-center sm:px-8 lg:py-40">
            <figcaption id="pensee-titre" className="text-[16px] font-medium text-[#ffd98a]">La pensée du jour, chaque matin dans l'application</figcaption>
            <blockquote aria-label={thought.verse} className="mt-8 font-verse text-[clamp(2rem,5.2vw,4.2rem)] leading-[1.12] italic">
              {words.map((w, i) => <span key={i} aria-hidden className="verse-word" style={v({ "--i": (i / words.length).toFixed(3) })}>{i === 0 ? "« " : ""}{w}{i === words.length - 1 ? " »" : " "}</span>)}
            </blockquote>
            <p className="mt-8 font-display text-[18px] font-semibold text-white/80">{thought.ref}</p>
          </figure>
        </section>
      )}

      {/* ───────── Confiance ───────── */}
      <section id="confiance" aria-labelledby="confiance-titre" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
        <h2 id="confiance-titre" data-reveal="tip" className={`${H2} max-w-[15ch]`}>Chercher l'amour demande de la <span className="site-lightText">confiance</span></h2>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {TRUST.map(({ icon: Icon, title, text }, i) => (
            <div key={title} data-reveal="flip" data-tilt className="tilt rounded-[28px] border border-white/10 bg-white/[0.04] p-7" style={v({ "--d": i })}>
              <Icon size={34} weight="duotone" className="text-[#ffd98a]" />
              <h3 className="mt-5 font-display text-[21px] font-semibold">{title}</h3>
              <p className="mt-2 text-[16px] text-white/65">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Événements ───────── */}
      {events.length > 0 && (
        <section aria-labelledby="evenements-titre" className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8 lg:pb-32">
          <h2 id="evenements-titre" data-reveal="tip" className={H2}>Prochains événements</h2>
          <p data-reveal="up" className="mt-4 max-w-[52ch] text-white/70">Les places se réservent dans l'application.</p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {events.map((e, i) => (
              <li key={e.id} data-reveal="spin" style={v({ "--d": i })}>
                <div data-tilt className="tilt">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[#241440]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {e.imageUrl && <img src={e.imageUrl} alt="" loading="lazy" className="size-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0719] via-[#0d0719]/30 to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full bg-[#ffd98a] px-3 py-1 text-[13.5px] font-semibold text-ink">{e.category}</span>
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="font-display text-[21px] leading-snug font-semibold">{e.title}</h3>
                      <p className="mt-2 flex items-center gap-1.5 text-[15px] text-white/75"><CalendarBlank size={17} className="shrink-0" />{eventDay(e.startsAt)}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-white/75"><MapPin size={17} className="shrink-0" />{e.online ? "En ligne" : e.city}</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────── Premium ───────── */}
      <section aria-labelledby="premium-titre" className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div data-reveal="up" className="premium grid gap-8 p-7 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:p-14">
          <div aria-hidden className="shine" />
          <div>
            <p className="inline-flex items-center gap-2 font-display text-[16px] font-semibold text-[#ffd98a]"><Crown size={20} weight="fill" />CoeurUni Premium</p>
            <h2 id="premium-titre" className="site-display mt-4 max-w-[12ch] text-[clamp(2.2rem,4.6vw,4rem)] text-[#ffe9b8]">L'essentiel est gratuit</h2>
            <p className="mt-4 max-w-[46ch] text-[#d9c69a]">S'inscrire, créer son profil, liker, discuter après un match, prier et lire la pensée du jour ne coûtent rien. Premium vous fait gagner du temps.</p>
          </div>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {PREMIUM.map(({ icon: Icon, text }) => <li key={text} className="flex items-center gap-3 border-t border-[#ffd98a]/20 py-4 text-[16.5px] font-medium text-[#fff3cf]"><Icon size={22} weight="duotone" className="shrink-0 text-[#ffd98a]" />{text}</li>)}
          </ul>
        </div>
      </section>

      {/* ───────── Téléchargement ───────── */}
      <section id="telecharger" aria-labelledby="telecharger-titre" className="relative scroll-mt-10 overflow-hidden" style={v({ "--x": "24%", "--y": "50%" })}>
        <div aria-hidden className="glow opacity-60" /><div aria-hidden className="dust" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-28 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-40">
          <div aria-hidden data-reveal="spin" className="rings relative mx-auto aspect-[16/11] w-full max-w-[420px]"><span className="ring ring--a" /><span className="ring ring--b" /></div>
          <div>
            <h2 id="telecharger-titre" data-reveal="tip" className={`${H2} site-lightText max-w-[12ch]`}>Votre histoire peut commencer ici</h2>
            <p data-reveal="up" className="mt-5 max-w-[40ch] text-[18px] text-white/75">L'inscription est gratuite. Il faut avoir 18 ans et chercher une relation sérieuse.</p>
            <div data-reveal="up" className="mt-8" style={v({ "--d": 1 })}><GetApp stores={stores} dark id="email-bas" /></div>
          </div>
        </div>
      </section>
    </>
  );
}
