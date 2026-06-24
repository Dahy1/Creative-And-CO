import Effects from "@/components/Effects";
import "@/styles/home.css";
import "@/styles/services.css";
import "@/styles/projects.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const SCRIPTS = [
  {
    "src": "/Creative-And-CO/page/home/01.js"
  },
  {
    "src": "/Creative-And-CO/page/home/02.js"
  },
  {
    "src": "/Creative-And-CO/page/home/03.js",
    "module": true
  },
  {
    "src": "/Creative-And-CO/page/home/04.js",
    "module": true
  },
  {
    "src": "/Creative-And-CO/page/home/05.js"
  },
  {
    "src": "/Creative-And-CO/page/home/reveal.js"
  },
  {
    "src": "/Creative-And-CO/page/home/projects.js"
  },
  {
    "src": "/Creative-And-CO/page/home/videocard.js"
  }
];

export default function HomePage() {
  return (
    <>
      <div id="cc-field" aria-hidden="true"></div>

          <SiteNav />

          <div id="cc-page">
          <section className="stage" id="stage">

            <div className="hero">
              <h1>
                <span className="digital">Egypt&rsquo;s #1</span>
                <span className="studio">creative studio<span className="dot">.</span></span>
              </h1>
              <p className="lede">
                Lorem ipsum dolor sit amet consectetur adipiscing elit Ut et massa mi.
                Aliquam in hendrerit urna. Pellentesque sit amet sapien fringilla.
              </p>
      
              <div className="stats-wrap">
                <div className="stats-label">Past Year Stats</div>
                <div className="stats-rule"></div>
                <div className="stats">
                  <div className="stat">
                    <div className="num">12,000+</div>
                    <div className="cap">Leads Generated</div>
                  </div>
                  <div className="stat">
                    <div className="num">320%</div>
                    <div className="cap">Revenue Growth</div>
                  </div>
                  <div className="stat">
                    <div className="num">4.5X</div>
                    <div className="cap">ROAS</div>
                  </div>
                </div>
              </div>
            </div>
      
            
            <div className="video-card">
              <video
                src="/Creative-And-CO/assets/video/showreel.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="Halo showreel — a design-led creative agency"
              ></video>
              <div className="play"></div>
            </div>
          </section>


          <section className="services" id="services" aria-label="Our services">
            <div className="services-inner">
              <header className="services-head" data-svc-reveal>
                <h2 className="services-title">
                  Services that<span className="svc-amp"> compound</span>.
                </h2>
              </header>
              <div className="svc-list">
                <article className="svc-row" data-svc-reveal>
                  <span className="svc-index">01</span>
                  <h3 className="svc-name">Branding</h3>
                  <p className="svc-desc">
                    Identity systems, naming, and guidelines built to scale across
                    every touchpoint.
                  </p>
                </article>
                <article className="svc-row" data-svc-reveal>
                  <span className="svc-index">02</span>
                  <h3 className="svc-name">Web Design</h3>
                  <p className="svc-desc">
                    Conversion-first sites and interfaces, designed and built end to
                    end.
                  </p>
                </article>
                <article className="svc-row" data-svc-reveal>
                  <span className="svc-index">03</span>
                  <h3 className="svc-name">Performance Marketing</h3>
                  <p className="svc-desc">
                    Paid media and growth loops measured against revenue, not vanity
                    metrics.
                  </p>
                </article>
                <article className="svc-row" data-svc-reveal>
                  <span className="svc-index">04</span>
                  <h3 className="svc-name">Content &amp; Social</h3>
                  <p className="svc-desc">
                    Stories and assets that earn attention and keep your audience
                    close.
                  </p>
                </article>
                <article className="svc-row" data-svc-reveal>
                  <span className="svc-index">05</span>
                  <h3 className="svc-name">Motion &amp; 3D</h3>
                  <p className="svc-desc">
                    Film, animation, and real-time visuals that make the brand move.
                  </p>
                </article>
                <article className="svc-row" data-svc-reveal>
                  <span className="svc-index">06</span>
                  <h3 className="svc-name">Strategy</h3>
                  <p className="svc-desc">
                    Positioning, research, and roadmaps that turn ambition into a
                    plan.
                  </p>
                </article>
              </div>
            </div>
          </section>


          <section className="projects" id="projects" aria-label="Selected projects">
            <div className="projects-inner">
              <header className="projects-head" data-reveal-up>
                <h2 className="services-title">
                  Projects we&rsquo;re<span className="svc-amp"> proud of</span>.
                </h2>
              </header>

              <div className="proj-list">
                <article className="proj" data-reveal-up>
                  <a className="proj-title-link" href="/Creative-And-CO/kiwebank/">
                    <h3 className="proj-title">Vodafone — Mohamed Salah campaign</h3>
                  </a>
                  <div className="proj-meta">
                    <span className="proj-label">Client</span><span className="proj-val">Vodafone</span>
                    <span className="proj-label">Discipline</span><span className="proj-val">Creative &amp; Campaign</span>
                    <span className="proj-label">Scope</span><span className="proj-val">Production, Digital Rollout</span>
                    <span className="proj-label">Year</span><span className="proj-val">2025</span>
                  </div>
                  <a className="proj-media" href="/Creative-And-CO/kiwebank/" aria-label="Vodafone — Mohamed Salah campaign">
                    <img src="/Creative-And-CO/assets/img/projects-cover.jpg" alt="Vodafone — Mohamed Salah campaign" loading="lazy" />
                  </a>
                </article>

                <article className="proj" data-reveal-up>
                  <a className="proj-title-link" href="/Creative-And-CO/kiwebank/">
                    <h3 className="proj-title">Google Egypt — Creative, end to end</h3>
                  </a>
                  <div className="proj-meta">
                    <span className="proj-label">Client</span><span className="proj-val">Google</span>
                    <span className="proj-label">Discipline</span><span className="proj-val">Creative &amp; Post-Production</span>
                    <span className="proj-label">Scope</span><span className="proj-val">Production, Ad Creative</span>
                    <span className="proj-label">Year</span><span className="proj-val">2025</span>
                  </div>
                  <a className="proj-media" href="/Creative-And-CO/kiwebank/" aria-label="Google Egypt — Creative, end to end">
                    <img src="/Creative-And-CO/assets/img/projects-cover.jpg" alt="Google Egypt — Creative, end to end" loading="lazy" />
                  </a>
                </article>

                <article className="proj" data-reveal-up>
                  <a className="proj-title-link" href="/Creative-And-CO/kiwebank/">
                    <h3 className="proj-title">McDonald&rsquo;s Egypt — Built for performance</h3>
                  </a>
                  <div className="proj-meta">
                    <span className="proj-label">Client</span><span className="proj-val">McDonald&rsquo;s</span>
                    <span className="proj-label">Discipline</span><span className="proj-val">Media &amp; Campaign</span>
                    <span className="proj-label">Scope</span><span className="proj-val">Production, Performance</span>
                    <span className="proj-label">Year</span><span className="proj-val">2025</span>
                  </div>
                  <a className="proj-media" href="/Creative-And-CO/kiwebank/" aria-label="McDonald's Egypt — Built for performance">
                    <img src="/Creative-And-CO/assets/img/projects-cover.jpg" alt="McDonald's Egypt — Built for performance" loading="lazy" />
                  </a>
                </article>

                <article className="proj" data-reveal-up>
                  <a className="proj-title-link" href="/Creative-And-CO/kiwebank/">
                    <h3 className="proj-title">Mobil Switzerland — Social at scale</h3>
                  </a>
                  <div className="proj-meta">
                    <span className="proj-label">Client</span><span className="proj-val">Mobil</span>
                    <span className="proj-label">Discipline</span><span className="proj-val">Media &amp; Social</span>
                    <span className="proj-label">Scope</span><span className="proj-val">Production, Scaling</span>
                    <span className="proj-label">Year</span><span className="proj-val">2025</span>
                  </div>
                  <a className="proj-media" href="/Creative-And-CO/kiwebank/" aria-label="Mobil Switzerland — Social at scale">
                    <img src="/Creative-And-CO/assets/img/projects-cover.jpg" alt="Mobil Switzerland — Social at scale" loading="lazy" />
                  </a>
                </article>
              </div>
            </div>
          </section>


          <section className="void-section" id="void" aria-label="Creative & Co manifesto">
            <div className="void-sticky" id="voidSticky">
              <div className="void-bg"></div>
              
              <div className="void-vignette"></div>
              <div className="void-text">
                <p className="void-line" data-win="0.20,0.38">
                  <strong>We don&rsquo;t just execute.</strong> We build systems that
                  grow your business.
                </p>
                <p className="void-line" data-win="0.38,0.56">
                  No campaigns without purpose. No decisions without data. No metrics
                  without impact.
                </p>
                <p className="void-line" data-win="0.56,0.74">
                  <span className="hl">Only scalable, measurable growth.</span>
                </p>
                <p className="void-line void-payoff" data-win="0.74,0.93">
                  To Creativity and Beyond.
                </p>
              </div>
            </div>
          </section>
      
          
          <SiteFooter />
          </div>
          
      
          
      <Effects scripts={SCRIPTS} />
    </>
  );
}
