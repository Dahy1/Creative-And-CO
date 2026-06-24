"use client";

import Effects from "@/components/Effects";
import "@/styles/midu-base.css";
import "@/styles/kiwebank.css";
import "@/styles/huly-cta.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const SCRIPTS = [
  {
    "src": "/Creative-And-CO/assets/js/midu-interactions.js"
  },
  {
    "src": "/Creative-And-CO/page/kiwebank/01.js"
  }
];

export default function KiwebankBody() {
  return (
    <>
      <SiteNav />
      
          
          <header className="kb-hero" data-hero>
            <canvas className="kb-bg" id="kbBg" aria-hidden="true"></canvas>
            <div className="wrap-wide">
              <div className="kb-herotext">
                <h1 data-hero-item>Vodafone × Mohamed Salah</h1>
                <div className="kb-tags" data-hero-item>
                  <span>TV Commercial, Production</span><span className="dot">•</span
                  ><span>2025</span>
                </div>
                <div className="kb-intro" data-hero-item>
                  <p>
                    A nationwide TV commercial bringing Vodafone together with Egypt&rsquo;s
                    biggest football icon, Mohamed Salah — a high-energy spot built to
                    run across broadcast, cinema and social.
                  </p>
                  <p>
                    From concept and scripting to on-set direction and post, we crafted
                    a story that puts Salah at the heart of the brand and turns a
                    60-second film into a cultural moment.
                  </p>
                </div>
              </div>
              <div className="kb-herocard">
                <div className="kb-herovideo">
                  <iframe
                    src="https://www.youtube.com/embed/AtMnUV7v_Lg"
                    title="Vodafone × Mohamed Salah commercial"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            </div>
          </header>
      
          
          <section className="case">
            <div className="wrap-wide grid">
              
              <aside className="case-rail" id="rail">
                <div className="tab active" data-tab="overview">
                  <div className="tab-label">Overview</div>
                  <div className="tab-body">
                    <h2>Putting a national icon at the heart of the brand</h2>
                    <p>
                      A broadcast-led campaign uniting Vodafone with Mohamed Salah. We
                      partnered with the team to shape the creative — from the core
                      idea to the final film that ran across TV, cinema and social.
                    </p>
                  </div>
                </div>
                <div className="tab" data-tab="challenge">
                  <div className="tab-label">The Challenge</div>
                  <div className="tab-body">
                    <h2>Turning a 60-second spot into a moment</h2>
                    <p>
                      Star-led commercials live or die on authenticity. The goal was
                      to make Salah feel real and human on screen, land Vodafone&rsquo;s
                      message fast, and create something the whole country would talk
                      about.
                    </p>
                  </div>
                </div>
                <div className="tab" data-tab="product">
                  <div className="tab-label">Production &amp; Direction</div>
                  <div className="tab-body">
                    <h2>Bringing the story to life on set</h2>
                    <p>
                      A full-scale shoot: casting, location, art direction and a tight
                      directorial vision. Every frame was crafted to keep Salah natural
                      and the brand unmistakable.
                    </p>
                  </div>
                </div>
                <div className="tab" data-tab="web">
                  <div className="tab-label">Launch &amp; Distribution</div>
                  <div className="tab-body">
                    <h2>One hero film, built for every screen</h2>
                    <p>
                      We delivered the spot cut for every channel — broadcast, cinema
                      and a family of social edits — so the campaign hit with the same
                      energy everywhere it played.
                    </p>
                  </div>
                </div>
              </aside>
      
              
              <div className="case-main">
                <div className="block" id="overview">
                  <h3>Overview</h3>
                  <div className="show brandcard">
                    <div className="kiwe-word">Vodafone</div>
                    <div className="ph" role="img" aria-label="Vodafone × Mohamed Salah campaign key art"></div>
                  </div>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Hero film stills from the commercial"></div>
                  </div>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Mohamed Salah on screen in the Vodafone spot"></div>
                  </div>
                </div>

                <div className="block" id="challenge">
                  <h3>The challenge</h3>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Storyboard and concept frames"></div>
                  </div>
                </div>

                <div className="block" id="product">
                  <h3>Production &amp; direction</h3>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Behind the scenes on set"></div>
                  </div>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Lighting and camera setup during the shoot"></div>
                  </div>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Colour grade and post-production"></div>
                  </div>
                </div>

                <div className="block" id="web">
                  <h3>Launch &amp; distribution</h3>
                  <div className="show">
                    <div className="ph" role="img" aria-label="The commercial running on broadcast"></div>
                  </div>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Social-cut edits of the campaign"></div>
                  </div>
                  <div className="show">
                    <div className="ph" role="img" aria-label="Out-of-home and cinema placements"></div>
                  </div>
                </div>
              </div>
            </div>
          </section>
      
          
          <SiteFooter />
      <Effects scripts={SCRIPTS} />
    </>
  );
}
