import { useState } from 'react'
import { SITE, SERVICES, FAQS } from '../lib/site'
import { waUrl } from '../lib/format'
import { track } from '../lib/track'
import Seo from '../components/Seo'
import { localBusinessJsonLd, faqJsonLd } from '../lib/schema'
import Reveal from '../components/Reveal'
import { WaIcon, BoltIcon, ShieldIcon } from '../components/Icons'

function WrenchIcon(p) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M14.7 6.3a4 4 0 0 0-5.2 5.2L4 17l3 3 5.5-5.5a4 4 0 0 0 5.2-5.2l-2.5 2.5-2-.5-.5-2 2.5-2.5Z" />
    </svg>
  )
}
function TruckIcon(p) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18.5" r="1.8" />
      <circle cx="17.5" cy="18.5" r="1.8" />
    </svg>
  )
}

const SVC_ICONS = [BoltIcon, WrenchIcon, ShieldIcon, TruckIcon]

export default function Services() {
  const openWa = (msg) => {
    track.whatsapp({ page: location.pathname, type: 'service' })
    window.open(waUrl(msg, location.href), '_blank')
  }

  return (
    <>
      <Seo
        title="Printer Services in Jaipur | Installation, Repair, AMC & Delivery"
        desc="Printer installation, repair, AMC and delivery in Jaipur with genuine Canon parts. Book any service on WhatsApp."
        jsonLd={[localBusinessJsonLd(), faqJsonLd()]}
      />
      <div className="container">
        <div className="list-head">
          <div className="eyebrow">Services</div>
          <h1>We service what we sell.</h1>
          <p className="list-sub">
            Installation, repair, AMC and delivery — in Jaipur, with genuine Canon parts.
          </p>
        </div>

        <div className="svc-grid" style={{ paddingBottom: 40 }}>
          {SERVICES.map((s, i) => {
            const Ic = SVC_ICONS[i]
            return (
              <Reveal key={s.id} delay={i * 70}>
                <div className="svc">
                  <div className="svc-head">
                    <span className="svc-icon" aria-hidden>
                      <Ic width={20} height={20} />
                    </span>
                    <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h4>{s.name}</h4>
                  <p>{s.text}</p>
                  <button type="button" className="btn btn-dark btn-sm svc-cta" onClick={() => openWa(s.msg)}>
                    <WaIcon /> {s.cta}
                  </button>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>

      <FaqSection />
    </>
  )
}

function FaqSection() {
  const [open, setOpen] = useState(0)
  return (
    <section className="section section-sm" id="faq">
      <div className="container">
        <Reveal>
          <div className="eyebrow">FAQ</div>
          <h2 className="title">Answers, before you ask.</h2>
          <p className="lede" style={{ marginBottom: 30 }}>
            Genuine, warranty, delivery, GST, exchange.
          </p>
        </Reveal>
        <div className="faq-list">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <button type="button" className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}
                <span className="plus">+</span>
              </button>
              <div className="faq-a" style={{ maxHeight: open === i ? 400 : 0 }}>
                <p>{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
