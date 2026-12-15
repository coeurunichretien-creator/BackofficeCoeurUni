import { BookOpenText, CalendarBlank, ChatsCircle, Crown, Eye, Flag, HandHeart, HandsPraying, Heart, MapPin, Microphone, SealCheck, ShieldCheck, Sliders, SquaresFour, UserPlus } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import type { CSSProperties } from "react";
import { GetApp } from "@/components/site/get-app";
import { Motion } from "@/components/site/motion";
import { Mark } from "@/components/ui";
import { safeImage, siteData } from "@/lib/site";
import { LANDING } from "@/lib/site-content";

export const revalidate = 60;

const v = (o: Record<string, string | number>) => o as CSSProperties;
// La mise en forme reste dans le code ; les textes et les images viennent du back-office (Réglages, « Page d'accueil »).
const PILLARS = [
  { id: "rencontre", bg: "bg-[#6a40b0] text-white", soft: "text-white/75", line: "border-white/20", pos: "object-[50%_22%]" },
  { id: "communaute", bg: "bg-white text-ink ring-1 ring-line", soft: "text-muted", line: "border-line", pos: "" },
  { id: "foi", bg: "bg-[#241440] text-white", soft: "text-white/70", line: "border-white/15", pos: "" },
] as const;
const HERO_TILES = [
  { label: "Rencontres", src: "/img/rencontre.jpg", alt: "Un couple chrétien souriant", pos: "object-[50%_22%]", place: "right-1 top-[6%] rotate-[4deg] sm:-right-12" },
  { label: "Communauté", src: "/img/communaute.jpg", alt: "Un groupe de jeunes chrétiens devant une église", pos: "object-[50%_45%]", place: "right-0 top-[52%] -rotate-[3deg] sm:-right-16" },
];
// Les cinq raisons de rejoindre CoeurUni, dans l'ordre des motivations proposées à l'inscription.
const REASONS = [
  { id: "mariage", pos: "object-[50%_22%]", Icon: Heart }, { id: "amis", pos: "object-[38%_40%]", Icon: UserPlus }, { id: "priere", pos: "object-[58%_40%]", Icon: HandsPraying },
  { id: "foi", pos: "object-[50%_40%]", Icon: BookOpenText }, { id: "oeuvres", pos: "object-[40%_40%]", Icon: HandHeart },
] as const;
const TRUST_ICONS = [SealCheck, Flag, ShieldCheck];
const PREMIUM = [["discovery", SquaresFour], ["seeLikes", Eye], ["unlimitedLikes", Heart], ["advancedFilters", Sliders], ["longerVoice", Microphone], ["morePrayers", ChatsCircle]] as const;
const eventDay = (d: string) => { const t = new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); return t[0].toUpperCase() + t.slice(1); };
const H2 = "site-display text-[clamp(2.6rem,6.4vw,5.4rem)]";

/** Image du site (optimisée par Next) ou image déposée depuis le back-office (servie telle quelle). */
function Pic({ src, alt, sizes, className = "", priority }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  if (src.startsWith("/")) return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className={`absolute inset-0 size-full ${className}`} />;
}

function Strip({ words, className, rev, t }: { words: string[]; className: string; rev?: boolean; t: string }) {
  const run = (hidden: boolean) => words.map((w, i) => <span key={`${i}${hidden}`} aria-hidden={hidden || undefined}>{w}<i aria-hidden>✦</i></span>);
  return (
    <div className={`overflow-hidden py-3 site-display text-[clamp(1.7rem,3.6vw,3rem)] leading-none ${className}`}>
      <div className={`strip ${rev ? "strip--rev" : ""}`} style={v({ "--t": t })}>{run(false)}{run(true)}{run(true)}{run(true)}</div>
    </div>
  );
}

export default async function Home() {
  const { site, landing: L, premiumPerks, stores, thought, events } = await siteData();
  // Le carrousel a besoin d'au moins six cartes pour faire le tour : une liste courte est répétée en entier, pour qu'un même profil ne se retrouve jamais à côté de lui-même.
  const base = L.profiles.list.filter((p) => p.name).slice(0, 12);
  const profiles = base.length ? Array.from({ length: base.length * Math.ceil(6 / base.length) }, (_, i) => base[i % base.length]) : [];
  const perks = PREMIUM.filter(([k]) => premiumPerks[k] && L.premium[k]);
  const trust = L.trust.title.trim().split(/\s+/);
  const parts = site.heroTitle.replace(/\.$/, "").split(/,\s*/);
  const big = parts.length > 1 ? parts.slice(0, -1) : parts, tail = parts.length > 1 ? parts[parts.length - 1] : "";
  const words = thought ? thought.verse.split(/\s+/) : [];
  // Section ajoutée après coup : tant que l'API ne l'envoie pas, les textes de départ du site s'affichent.
  const reasons = L.reasons ?? LANDING.reasons;
  return (
    <>
      <Motion />

      {/* ───────── Héros ───────── */}
      <section className="relative overflow-hidden pt-[76px]" style={v({ "--x": "71%", "--y": "20%" })}>
        <div aria-hidden className="glow" /><div aria-hidden className="rays" /><div aria-hidden className="dust" /><div aria-hidden className="dust dust--slow" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pt-10 pb-24 sm:px-8 lg:min-h-[calc(100dvh-76px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pt-6 lg:pb-20">
          <div className="min-w-0">
            <h1 aria-label={site.heroTitle}>
              {big.map((line, i) => <span key={i} aria-hidden className="hero-line site-display text-[clamp(2.3rem,14.4vw,3.3rem)] sm:text-[clamp(3.3rem,7.3vw,6.5rem)]" style={v({ "--n": i })}><span className="site-lightText inline-block">{line}{i < big.length - 1 || tail ? "," : ""}</span></span>)}
              {tail && <span aria-hidden className="hero-line mt-5 !whitespace-normal" style={v({ "--n": big.length })}><span className="font-verse text-[clamp(1.55rem,7.6vw,1.9rem)] sm:text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.05] text-brand-600 italic">{tail}.</span></span>}
            </h1>
            <p className="hero-rise mt-7 max-w-[44ch] text-[19px] leading-[1.55] text-muted" style={v({ "--n": big.length + 1 })}>{site.heroText}</p>
            <div className="hero-rise mt-9" style={v({ "--n": big.length + 2 })}><GetApp stores={stores} /></div>
          </div>

          <div className="hero-visual relative mx-auto w-full max-w-[430px]">
            <div data-tilt className="tilt relative">
              <div aria-hidden className="orbit orbit--1" /><div aria-hidden className="orbit orbit--2" />
              <div className="arch relative aspect-[3/4]">
                <Pic src={safeImage(L.hero.image, "/img/priere.jpg")} alt={L.hero.alt} priority sizes="(min-width: 1024px) 430px, 88vw" className={`object-cover ${L.hero.image === "/img/priere.jpg" ? "object-[58%_50%]" : ""}`} />
              </div>
              {/* Vignettes : CoeurUni ne se limite pas aux rencontres. */}
              {HERO_TILES.map((t) => (
                <figure key={t.label} className={`hero-tile absolute w-[118px] rounded-[22px] bg-white p-1.5 pb-0 shadow-[0_24px_50px_-20px_rgb(40_23_70/0.55)] sm:w-[148px] ${t.place}`} style={{ transform: "translateZ(80px)" }}>
                  <div className="relative aspect-square overflow-hidden rounded-[17px]"><Image src={t.src} alt={t.alt} fill sizes="148px" className={`object-cover ${t.pos}`} /></div>
                  <figcaption className="py-2 text-center text-[14px] font-semibold text-brand-700 sm:text-[15px]">{t.label}</figcaption>
                </figure>
              ))}
              <div aria-hidden className="seal-wrap absolute -bottom-9 -left-7 size-[148px] sm:-left-14 sm:size-[172px]" style={{ transform: "translateZ(60px)" }}>
                <svg viewBox="0 0 200 200" className="seal size-full">
                  <circle cx="100" cy="100" r="99" fill="#54318f" stroke="#fff" strokeOpacity=".45" />
                  <defs><path id="rond" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs>
                  <text fill="#fff" fontSize="17.5" letterSpacing="3.2" className="site-display"><textPath href="#rond" textLength="470" lengthAdjust="spacing">{L.seal}</textPath></text>
                </svg>
                <span className="absolute inset-0 grid place-items-center"><Mark size={64} tone="white" /></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Bandeaux croisés ───────── */}
      {L.wordsA.length > 0 && L.wordsB.length > 0 && <div aria-hidden className="relative z-10 -my-6 py-10">
        <div className="-mx-6 rotate-[-2.2deg] bg-[#8055c7] text-white"><Strip words={L.wordsA} className="" t="34s" /></div>
        <div className="-mx-6 -mt-3 rotate-[1.6deg] bg-brand-950 text-brand-200"><Strip words={L.wordsB} className="" rev t="42s" /></div>
      </div>}

      {/* ───────── Cinq raisons de nous rejoindre : une par ligne, l'image tourne en place au défilement ───────── */}
      <section aria-labelledby="raisons-titre" className="relative px-5 pt-24 sm:px-8 lg:pt-32">
        <div aria-hidden className="reasons-grid" />
        <div className="relative mx-auto max-w-[1240px]">
          <div className="text-center">
            <h2 id="raisons-titre" data-reveal="tip" className={`${H2} site-lightText mx-auto max-w-[20ch]`}>{reasons.title}</h2>
            <p data-reveal="up" className="mx-auto mt-5 max-w-[56ch] text-muted">{reasons.text}</p>
          </div>
          <ol className="mt-10 lg:mt-16">
            {REASONS.map(({ id, pos, Icon }, i) => { const r = { ...LANDING.reasons.items[id], ...reasons.items?.[id] }; const flip = i % 2 === 1; const n = String(i + 1).padStart(2, "0"); return (
              <li key={id} data-scroll className="reason grid items-center gap-10 py-14 lg:min-h-[84vh] lg:grid-cols-2 lg:gap-24 lg:py-10" style={v({ "--dir": flip ? -1 : 1 })}>
                <div className={`reason-visual relative ${flip ? "lg:order-2" : ""}`}>
                  <span aria-hidden className={`reason-num site-display ${flip ? "right-0 lg:-right-6" : "left-0 lg:-left-6"}`}>{n}</span>
                  <div className="reason-stage relative">
                    <div data-tilt className="tilt">
                      <div className="reason-frame relative aspect-[5/4] overflow-hidden rounded-[32px]">
                        <Pic src={safeImage(r.image, LANDING.reasons.items[id].image)} alt={r.alt} sizes="(min-width: 1024px) 580px, 92vw" className={`reason-img object-cover ${r.image === LANDING.reasons.items[id].image ? pos : ""}`} />
                      </div>
                      {r.chip && <div aria-hidden className={`reason-chip absolute -bottom-7 ${flip ? "left-3 sm:-left-10" : "right-3 sm:-right-10"}`}>
                        <div className="reason-chip-in flex items-center gap-3 rounded-2xl bg-white py-3 pr-5 pl-3 shadow-[0_24px_50px_-18px_rgb(40_23_70/0.5)] ring-1 ring-line">
                          <span className="grid size-10 place-items-center rounded-xl bg-brand-500 text-white"><Icon size={21} weight="fill" /></span>
                          <span className="text-[15px] font-semibold text-ink">{r.chip}</span>
                        </div>
                      </div>}
                    </div>
                  </div>
                </div>
                <div className="reason-copy pt-4 lg:pt-0">
                  <p data-reveal="up" className="flex items-center gap-4 text-[15px] font-semibold text-brand-600"><span className="tabular-nums">{n}</span><span aria-hidden className="reason-line h-px w-14 origin-left bg-brand-400" />{r.label}</p>
                  <h3 data-reveal="up" className="mt-5 max-w-[16ch] font-display text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance" style={v({ "--d": 1 })}>{r.title}</h3>
                  <p data-reveal="up" className="mt-6 max-w-[42ch] text-[18px] leading-[1.6] text-muted" style={v({ "--d": 2 })}>{r.text}</p>
                </div>
              </li>
            ); })}
          </ol>
        </div>
      </section>

      {/* ───────── Profils en rotation ───────── */}
      {profiles.length > 0 && <section aria-labelledby="profils-titre" className="relative overflow-hidden px-5 pt-24 pb-10 sm:px-8 lg:pt-32">
        <div className="mx-auto max-w-[1240px] text-center">
          <h2 id="profils-titre" data-reveal="tip" className={`${H2} site-lightText mx-auto max-w-[14ch]`}>{L.profiles.title}</h2>
          <p data-reveal="up" className="mx-auto mt-5 max-w-[52ch] text-muted">{L.profiles.text}</p>
        </div>
        <div data-reveal="up" className="cyl mt-16" style={v({ "--n": profiles.length, "--k": (1 / (2 * Math.tan(Math.PI / profiles.length)) + 0.215).toFixed(3) })}>
          <div className="cyl-tilt">
            <div className="cyl-ring">
              {profiles.map((p, i) => (
                <figure key={i} className="cyl-card" style={v({ "--i": i })}>
                  <Pic src={safeImage(p.image, "/img/p/f1.jpg")} alt="" sizes="232px" className="object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1c0f33] via-[#1c0f33]/75 to-transparent p-4 pt-12 text-left text-white">
                    <p className="flex items-center gap-1.5 font-display text-[18px] leading-tight font-semibold">{p.name}{p.age ? `, ${p.age} ans` : ""}{p.certified && <SealCheck size={17} weight="fill" className="text-[#ffd98a]" />}</p>
                    <p className="text-[14px] text-white/70">{p.city}</p>
                    {p.confession && <p className="mt-2 inline-block rounded-full bg-white/14 px-2.5 py-0.5 text-[13px] font-medium backdrop-blur">{p.confession}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
        <p className="relative mt-16 text-center text-[14px] text-faint">{L.profiles.note}</p>
      </section>}

      {/* ───────── Trois piliers, cartes empilées ───────── */}
      <div className="mx-auto max-w-[1240px] px-5 pt-16 pb-24 sm:px-8 lg:pb-32">
        {PILLARS.map((p, i) => { const c = L.pillars[p.id]; return (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-titre`} data-stack data-scroll className={`stack-card mb-8 grid scroll-mt-20 items-center gap-8 overflow-hidden rounded-[36px] p-6 shadow-[0_-24px_60px_-34px_rgb(40_23_70/0.5)] sm:p-10 lg:min-h-[560px] lg:grid-cols-2 lg:gap-14 lg:p-14 ${p.bg}`} style={v({ "--i": i, "--dir": i % 2 ? -1 : 1 })}>
            <div className={i % 2 ? "lg:order-2" : ""}>
              <div className="stack-img relative aspect-[5/4] overflow-hidden rounded-[26px]">
                <Pic src={safeImage(c.image, `/img/${p.id}.jpg`)} alt={c.alt} sizes="(min-width: 1024px) 540px, 88vw" className={`object-cover ${c.image === `/img/${p.id}.jpg` ? p.pos : ""}`} />
              </div>
            </div>
            <div>
              <h2 id={`${p.id}-titre`} className="site-display max-w-[17ch] text-[clamp(2.1rem,4vw,3.5rem)]">{c.title}</h2>
              <p className={`mt-5 max-w-[50ch] ${p.soft}`}>{c.text}</p>
              <ul className="mt-6">
                {c.points.filter(Boolean).map((t, k) => <li key={k} className={`border-t py-3 text-[16.5px] font-medium ${p.line}`}>{t}</li>)}
              </ul>
            </div>
          </section>
        ); })}
      </div>

      {/* ───────── La pensée du jour ───────── */}
      {thought && (
        <section aria-labelledby="pensee-titre" data-scroll className="on-dark relative mx-3 overflow-hidden rounded-[36px] bg-[#1c0f33] sm:mx-6" style={v({ "--x": "50%", "--y": "-4%" })}>
          <Image src="/img/bible.jpg" alt="" fill sizes="100vw" className="object-cover opacity-30" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#1c0f33] via-[#1c0f33]/60 to-[#1c0f33]" />
          <div aria-hidden className="glow" /><div aria-hidden className="rays" /><div aria-hidden className="dust" />
          <figure className="relative mx-auto max-w-[1000px] px-5 py-28 text-center sm:px-8 lg:py-40">
            <figcaption id="pensee-titre" className="text-[16px] font-medium text-[#ffd98a]">{L.thought.label}</figcaption>
            <blockquote aria-label={thought.verse} className="mt-8 font-verse text-[clamp(2rem,5.2vw,4.2rem)] leading-[1.12] italic">
              {words.map((w, i) => <span key={i} aria-hidden className="verse-word" style={v({ "--i": (i / words.length).toFixed(3) })}>{i === 0 ? "« " : ""}{w}{i === words.length - 1 ? " »" : " "}</span>)}
            </blockquote>
            <p className="mt-8 font-display text-[18px] font-semibold text-white/80">{thought.ref}</p>
          </figure>
        </section>
      )}

      {/* ───────── Confiance ───────── */}
      <section id="confiance" aria-labelledby="confiance-titre" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
        <h2 id="confiance-titre" data-reveal="tip" className={`${H2} max-w-[15ch]`}>{trust.slice(0, -1).join(" ")} <span className="site-lightText">{trust[trust.length - 1]}</span></h2>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {L.trust.items.filter((t) => t.title).map(({ title, text }, i) => { const Icon = TRUST_ICONS[i % TRUST_ICONS.length]; return (
            <div key={i} data-reveal="flip" data-tilt className="tilt rounded-[28px] border border-line bg-white p-7 shadow-[0_24px_50px_-36px_rgb(40_23_70/0.5)]" style={v({ "--d": i })}>
              <Icon size={34} weight="duotone" className="text-brand-500" />
              <h3 className="mt-5 font-display text-[21px] font-semibold">{title}</h3>
              <p className="mt-2 text-[16px] text-muted">{text}</p>
            </div>
          ); })}
        </div>
      </section>

      {/* ───────── Événements ───────── */}
      {events.length > 0 && (
        <section aria-labelledby="evenements-titre" className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8 lg:pb-32">
          <h2 id="evenements-titre" data-reveal="tip" className={H2}>{L.events.title}</h2>
          <p data-reveal="up" className="mt-4 max-w-[52ch] text-muted">{L.events.text}</p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {events.map((e, i) => (
              <li key={e.id} data-reveal="spin" style={v({ "--d": i })}>
                <div data-tilt className="tilt">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[#241440] text-white shadow-[0_30px_50px_-34px_rgb(40_23_70/0.7)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {e.imageUrl && <img src={e.imageUrl} alt="" loading="lazy" className="size-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1c0f33] via-[#1c0f33]/30 to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-[13.5px] font-semibold text-brand-700">{e.category}</span>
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
            <h2 id="premium-titre" className="site-display mt-4 max-w-[12ch] text-[clamp(2.2rem,4.6vw,4rem)] text-[#ffe9b8]">{L.premium.title}</h2>
            <p className="mt-4 max-w-[46ch] text-[#d9c69a]">{L.premium.text}</p>
          </div>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {perks.map(([k, Icon]) => <li key={k} className="flex items-center gap-3 border-t border-[#ffd98a]/20 py-4 text-[16.5px] font-medium text-[#fff3cf]"><Icon size={22} weight="duotone" className="shrink-0 text-[#ffd98a]" />{L.premium[k]}</li>)}
          </ul>
        </div>
      </section>

      {/* ───────── Téléchargement ───────── */}
      <section id="telecharger" aria-labelledby="telecharger-titre" className="relative scroll-mt-10 overflow-hidden" style={v({ "--x": "24%", "--y": "50%" })}>
        <div aria-hidden className="glow" /><div aria-hidden className="dust" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-28 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-40">
          <div aria-hidden data-reveal="spin" className="rings relative mx-auto aspect-[16/11] w-full max-w-[420px]"><span className="ring ring--a" /><span className="ring ring--b" /></div>
          <div className="min-w-0">
            <h2 id="telecharger-titre" data-reveal="tip" className={`${H2} site-lightText max-w-[12ch]`}>{L.download.title}</h2>
            <p data-reveal="up" className="mt-5 max-w-[40ch] text-[18px] text-muted">{L.download.text}</p>
            <div data-reveal="up" className="mt-8" style={v({ "--d": 1 })}><GetApp stores={stores} /></div>
          </div>
        </div>
      </section>
    </>
  );
}
