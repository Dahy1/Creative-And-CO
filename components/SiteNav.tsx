"use client";

import { useEffect } from "react";
import "@/styles/home-menu.css";
import "@/styles/huly-cta.css";

const HULY = (
  <>
    <span className="huly-orange"></span>
    <span className="huly-haze"></span>
    <a className="huly-btn" href="/Creative-And-CO/contact/">
      <span className="huly-btn__light"></span>
      <span className="huly-btn__label">Get in touch</span>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 17 9" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="m12.495 0 4.495 4.495-4.495 4.495-.99-.99 2.805-2.805H0v-1.4h14.31L11.505.99z"
          clipRule="evenodd"
        ></path>
      </svg>
    </a>
  </>
);

/* Shared top nav used on every page. Pill expands on hover (geometry-based,
   no flicker) and contains the menu + in-menu CTA; a glowing CTA sits in the
   bar on desktop. Self-contained behaviour — no external page script needed. */
export default function SiteNav() {
  useEffect(() => {
    const menu = document.querySelector<HTMLElement>(".nav-menu");
    if (!menu) return;
    const root = document.documentElement;
    const head = menu.querySelector<HTMLElement>(".nm-head");
    const isTouch = window.matchMedia("(hover: none)").matches;
    const PAD = 10;
    let closeTimer: number | null = null;

    const open = () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      if (menu.classList.contains("open")) return;
      menu.classList.add("open");
      root.classList.add("menu-open");
      head?.setAttribute("aria-expanded", "true");
    };
    const close = () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      if (!menu.classList.contains("open")) return;
      menu.classList.remove("open");
      root.classList.remove("menu-open");
      head?.setAttribute("aria-expanded", "false");
    };

    const onMove = (e: PointerEvent) => {
      const r = menu.getBoundingClientRect();
      const inside =
        e.clientX >= r.left - PAD && e.clientX <= r.right + PAD &&
        e.clientY >= r.top - PAD && e.clientY <= r.bottom + PAD;
      if (inside) open();
      else if (menu.classList.contains("open") && !closeTimer) {
        closeTimer = window.setTimeout(() => { closeTimer = null; close(); }, 160);
      }
    };
    if (!isTouch) document.addEventListener("pointermove", onMove, { passive: true });

    const onHead = (e: Event) => { e.preventDefault(); menu.classList.contains("open") ? close() : open(); };
    head?.addEventListener("click", onHead);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    const scrim = document.querySelector<HTMLElement>(".menu-scrim");
    const onScrim = () => close();
    scrim?.addEventListener("click", onScrim);
    const links = Array.from(menu.querySelectorAll<HTMLAnchorElement>(".nm-body a"));
    const linkClose = () => window.setTimeout(close, 60);
    links.forEach((a) => a.addEventListener("click", linkClose));

    return () => {
      document.removeEventListener("pointermove", onMove);
      head?.removeEventListener("click", onHead);
      document.removeEventListener("keydown", onKey);
      scrim?.removeEventListener("click", onScrim);
      links.forEach((a) => a.removeEventListener("click", linkClose));
    };
  }, []);

  return (
    <>
      <nav className="nav" data-hero>
        <a className="brand" href="/Creative-And-CO/" data-hero-item>
          <img className="logo" src="/Creative-And-CO/assets/img/cco-logo.png" alt="Creative & Co" />
        </a>
        <div className="nav-menu" data-hero-item>
          <button className="nm-head" type="button" aria-expanded="false" aria-haspopup="true">
            <span className="menu">
              <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                <circle cx="5" cy="3.5" r="1.5" />
                <circle cx="11" cy="3.5" r="1.5" />
                <circle cx="5" cy="8" r="1.5" />
                <circle cx="11" cy="8" r="1.5" />
                <circle cx="5" cy="12.5" r="1.5" />
                <circle cx="11" cy="12.5" r="1.5" />
              </svg>
              <span className="nm-label-menu">Menu</span>
              <span className="nm-label-midu">Close</span>
              <span className="nm-label-close">Close</span>
            </span>
            <span className="slots">4/5 slots for June</span>
          </button>

          <div className="nm-body">
            <a className="mp-row" href="/Creative-And-CO/">
              <span>Home</span>
            </a>
            <a className="mp-row" href="/Creative-And-CO/how-we-work/">
              <span>How we work</span>
            </a>
            <a className="mp-row" href="/Creative-And-CO/contact/">
              <span>Contact</span>
            </a>
            <div className="mp-sep"></div>
            <div className="mp-foot">
              <div className="mp-social">
                <p className="mp-soc-label">Social media</p>
                <a href="">Facebook</a>
                <a href="">LinkedIn</a>
                <a href="">Instagram</a>
              </div>
              <span className="huly-wrap mp-cta">{HULY}</span>
            </div>
          </div>
        </div>
        <span className="huly-wrap nav-cta" data-hero-item>{HULY}</span>
      </nav>
      <div className="menu-scrim" aria-hidden="true"></div>
    </>
  );
}
