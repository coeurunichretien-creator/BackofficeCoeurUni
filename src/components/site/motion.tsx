"use client";
import { useEffect } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Mouvements du site : apparitions à l'entrée dans l'écran, progression au défilement (--p),
 * cartes empilées (--out) et inclinaison sous le pointeur (--rx, --ry). Rien ne bouge si le visiteur a demandé moins d'animations.
 */
export function Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".site");
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("motion-on");

    // L'état « apparu » est un attribut, pas une classe : React réécrit la classe d'un élément qu'il met à jour, ce qui le ferait disparaître à nouveau.
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute("data-in", ""); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const scrolled = [...root.querySelectorAll<HTMLElement>("[data-scroll]")];
    const stacked = [...root.querySelectorAll<HTMLElement>("[data-stack]")];
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = innerHeight;
      for (const el of scrolled) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        el.style.setProperty("--p", clamp((vh - r.top) / (vh * 0.85 + r.height * 0.35)).toFixed(3));
      }
      stacked.forEach((el, i) => {
        const next = stacked[i + 1];
        if (!next) return;
        const a = el.getBoundingClientRect(), b = next.getBoundingClientRect();
        el.style.setProperty("--out", clamp(1 - (b.top - a.top) / a.height).toFixed(3));
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    measure();

    const tilts = [...root.querySelectorAll<HTMLElement>("[data-tilt]")];
    const offs = tilts.map((el) => {
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--rx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--ry", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      };
      const leave = () => { el.style.setProperty("--rx", "0"); el.style.setProperty("--ry", "0"); };
      el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    });

    return () => { io.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); offs.forEach((f) => f()); root.classList.remove("motion-on"); };
  }, []);
  return null;
}
