"use client";

import { useEffect, useRef } from "react";
import "@/styles/site-footer.css";

/* Shared footer used on every page. Markup + behaviour (cycling slogan word,
   live office clocks, scroll-in reveal) are self-contained so it works on any
   page without extra page scripts. */
export default function SiteFooter() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. cycling slogan word
    const words = Array.from(root.querySelectorAll<HTMLElement>(".slogan-words span"));
    let wordTimer: number | undefined;
    if (words.length && !reduce) {
      let wi = 0;
      wordTimer = window.setInterval(() => {
        words[wi].classList.remove("on");
        wi = (wi + 1) % words.length;
        words[wi].classList.add("on");
      }, 2800);
    }

    // 2. live office clocks
    const branches = Array.from(root.querySelectorAll<HTMLElement>(".branch[data-tz]"));
    function setClocks() {
      const now = new Date();
      branches.forEach((b) => {
        let h = now.getHours(), m = now.getMinutes();
        try {
          const parts = new Intl.DateTimeFormat("en-US", {
            timeZone: b.dataset.tz,
            hour: "numeric",
            minute: "numeric",
            hour12: false,
          }).formatToParts(now);
          h = +(parts.find((p) => p.type === "hour")?.value ?? h);
          m = +(parts.find((p) => p.type === "minute")?.value ?? m);
        } catch {
          /* unknown tz -> local time */
        }
        const hourEl = b.querySelector<HTMLElement>(".hand-hour");
        const minEl = b.querySelector<HTMLElement>(".hand-minute");
        if (hourEl)
          hourEl.style.transform =
            "translateX(-50%) rotate(" + ((h % 12) * 30 + m * 0.5) + "deg)";
        if (minEl)
          minEl.style.transform = "translateX(-50%) rotate(" + m * 6 + "deg)";
      });
    }
    setClocks();
    const clockTimer = window.setInterval(setClocks, 30000);

    // 3. scroll-in reveal
    if (reduce) {
      root.classList.add("in-view");
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              root.classList.add("in-view");
              io.disconnect();
            }
          });
        },
        { threshold: 0.18 }
      );
      io.observe(root);
      return () => {
        io.disconnect();
        if (wordTimer) clearInterval(wordTimer);
        clearInterval(clockTimer);
      };
    }
    return () => {
      if (wordTimer) clearInterval(wordTimer);
      clearInterval(clockTimer);
    };
  }, []);

  return (
    <footer className="footer" id="footer" ref={ref}>
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-left">
            <div className="slogan" data-reveal>
              <p>Let&rsquo;s</p>
              <p>create</p>
              <p className="slogan-words">
                <span className="on">something</span>
                <span>impact</span>
                <span>stories</span>
                <span>brands</span>
              </p>
              <p>together</p>
            </div>
            <div className="footer-contact" data-reveal style={{ transitionDelay: "0.15s" }}>
              <a className="roll contact-link" href="/Creative-And-CO/contact/">
                <span className="roll-inner">
                  <span className="roll-text">Contact us &rarr;</span>
                  <span className="roll-clone" aria-hidden="true">Contact us &rarr;</span>
                </span>
              </a>
            </div>
          </div>

          <div className="branches">
            <div className="branch" data-tz="Africa/Cairo" data-reveal style={{ transitionDelay: "0.1s" }}>
              <div className="clock" aria-hidden="true">
                <div className="hand hand-hour"></div>
                <div className="hand hand-minute"></div>
              </div>
              <div className="branch-info">
                <p className="branch-country">Egypt</p>
                <div className="branch-address"><p>Fifth Settlement, New Cairo<br />Cairo</p></div>
                <p className="branch-phone">+20 100 000 0000</p>
              </div>
            </div>
            <div className="branch" data-tz="Asia/Dubai" data-reveal style={{ transitionDelay: "0.22s" }}>
              <div className="clock" aria-hidden="true">
                <div className="hand hand-hour"></div>
                <div className="hand hand-minute"></div>
              </div>
              <div className="branch-info">
                <p className="branch-country">UAE</p>
                <div className="branch-address"><p>Business Bay,<br />Dubai</p></div>
                <p className="branch-phone">+971 50 000 0000</p>
              </div>
            </div>
            <div className="branch" data-tz="Europe/London" data-reveal style={{ transitionDelay: "0.34s" }}>
              <div className="clock" aria-hidden="true">
                <div className="hand hand-hour"></div>
                <div className="hand hand-minute"></div>
              </div>
              <div className="branch-info">
                <p className="branch-country">UK</p>
                <div className="branch-address"><p>Shoreditch,<br />London</p></div>
                <p className="branch-phone">+44 20 0000 0000</p>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="socials" data-reveal>
            <ul className="socials-list">
              <li>
                <a className="roll" target="_blank" rel="noopener" href="https://www.facebook.com/">
                  <span className="roll-inner">
                    <span className="roll-text">Facebook</span>
                    <span className="roll-clone" aria-hidden="true">Facebook</span>
                  </span>
                </a>
              </li>
              <li>
                <a className="roll" target="_blank" rel="noopener" href="https://www.linkedin.com/">
                  <span className="roll-inner">
                    <span className="roll-text">LinkedIn</span>
                    <span className="roll-clone" aria-hidden="true">LinkedIn</span>
                  </span>
                </a>
              </li>
              <li>
                <a className="roll" target="_blank" rel="noopener" href="https://www.instagram.com/">
                  <span className="roll-inner">
                    <span className="roll-text">Instagram</span>
                    <span className="roll-clone" aria-hidden="true">Instagram</span>
                  </span>
                </a>
              </li>
            </ul>
          </div>
          <p className="copyright" data-reveal style={{ transitionDelay: "0.15s" }}>
            &copy; 2026 All rights reserved. Creative &amp; Co.
          </p>
        </div>
      </div>
    </footer>
  );
}
