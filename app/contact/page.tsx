"use client";

import "@/styles/contact.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const CLIENTS = [
  "Kiwibank",
  "Novä",
  "Vertex",
  "Halo",
  "Orbit",
  "Lumen",
  "Aurora",
  "Mono",
];

export default function ContactPage() {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const data = new FormData(f);
    const name = String(data.get("fullname") || "").trim();
    const email = String(data.get("email") || "").trim();
    const company = String(data.get("company") || "").trim();
    const msg = String(data.get("help") || "").trim();
    const subject = encodeURIComponent(
      `New enquiry${name ? ` from ${name}` : ""}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nCompany: ${company}\n\n${msg}`
    );
    window.location.href = `mailto:hello@creativeand.co?subject=${subject}&body=${body}`;
  }

  return (
    <>
      <SiteNav />
      <div className="contact-page">
      <main className="contact-main">
        <div className="contact-intro">
          <h1 className="contact-title">
            Talk to our
            <span className="serif">creative team.</span>
          </h1>
          <p className="contact-lede">
            Tell us about your brand and where you want to take it. We&rsquo;ll
            get back within one business day with the next steps.
          </p>

          <div className="contact-details">
            <div className="contact-detail">
              <span className="cd-label">Email</span>
              <a href="mailto:hello@creativeand.co">hello@creativeand.co</a>
            </div>
            <div className="contact-detail">
              <span className="cd-label">Studios</span>
              <span>Cairo &middot; Dubai &middot; London</span>
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="cf-field">
            <label htmlFor="cf-name">Full name</label>
            <input id="cf-name" name="fullname" type="text" placeholder="Jane Doe" />
          </div>
          <div className="cf-field">
            <label htmlFor="cf-email">Work email</label>
            <input id="cf-email" name="email" type="email" placeholder="jane@company.com" />
          </div>
          <div className="cf-field">
            <label htmlFor="cf-company">Company</label>
            <input id="cf-company" name="company" type="text" placeholder="Acme" />
          </div>
          <div className="cf-field">
            <label htmlFor="cf-help">How can we help?</label>
            <textarea
              id="cf-help"
              name="help"
              placeholder="We&rsquo;re looking for a brand & website partner…"
            ></textarea>
          </div>

          <button className="cf-submit" type="submit">Book a call</button>

          <div className="cf-foot">
            <p>Have a quick question?</p>
            <a className="cf-support" href="mailto:hello@creativeand.co">
              Email support
            </a>
          </div>
        </form>
      </main>

      <section className="contact-clients" aria-label="Selected clients">
        <p className="contact-clients-label">Trusted by teams at</p>
        <div className="client-grid">
          {CLIENTS.map((c) => (
            <div className="client-cell" key={c}>{c}</div>
          ))}
        </div>
      </section>
      </div>
      <SiteFooter />
    </>
  );
}
