import { useState } from 'react'
import { SITE } from '../lib/site'
import { waUrl } from '../lib/format'
import { track } from '../lib/track'
import Seo from '../components/Seo'
import { localBusinessJsonLd } from '../lib/schema'
import Reveal from '../components/Reveal'
import { WaIcon, PinIcon, ClockIcon, PhoneIcon } from '../components/Icons'

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', need: '' })

  // A short form (name, phone, need) opens WhatsApp with the details filled in.
  const send = (e) => {
    e.preventDefault()
    const parts = []
    if (form.name) parts.push(`Name: ${form.name}`)
    if (form.phone) parts.push(`Phone: ${form.phone}`)
    parts.push(form.need ? `I need: ${form.need}` : 'I need help choosing a printer.')
    const msg = `Hi, ${parts.join(', ')}.`
    track.whatsapp({ page: location.pathname, type: 'contact-form' })
    window.open(waUrl(msg, location.href), '_blank')
  }

  return (
    <>
      <Seo
        title="Contact Canon PIXMA Zone Jaipur | Address, Timings & WhatsApp"
        desc="Visit T-74, Raisar Plaza, Indira Bazar, Jaipur or message us on WhatsApp 7877061151 — we reply with stock, MRP and delivery."
        jsonLd={localBusinessJsonLd()}
      />
      <div className="container">
        <div className="list-head">
          <div className="eyebrow">Contact</div>
          <h1>One message away.</h1>
          <p className="list-sub">
            Tell us what you need — we reply on WhatsApp with stock, MRP and delivery.
          </p>
        </div>

        <div className="contact-grid">
          <Reveal>
            <div className="contact-form">
              <form onSubmit={send}>
                <label htmlFor="cf-name">Your name</label>
                <input
                  id="cf-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Ravi Kumar"
                />
                <label htmlFor="cf-phone">Phone</label>
                <input
                  id="cf-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Your number, so we can reach you"
                  inputMode="tel"
                />
                <label htmlFor="cf-need">What do you need?</label>
                <textarea
                  id="cf-need"
                  rows={4}
                  value={form.need}
                  onChange={(e) => setForm({ ...form, need: e.target.value })}
                  placeholder="e.g. A Wi-Fi ink tank printer under ₹20,000, or GI-71 ink for G3730"
                />
                <button className="btn btn-accent" type="submit" style={{ width: '100%' }}>
                  <WaIcon /> Send on WhatsApp
                </button>
              </form>
              <div className="contact-actions">
                <a
                  className="btn btn-ghost btn-sm"
                  href={`tel:+${'917877061151'}`}
                  onClick={() => track.call()}
                >
                  <PhoneIcon /> {SITE.whatsappDisplay}
                </a>
                <a
                  className="btn btn-ghost btn-sm"
                  href={SITE.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track.directions()}
                >
                  <PinIcon /> Get directions
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="visit-card" style={{ marginBottom: 16 }}>
              <dl>
                <dt>Address</dt>
                <dd>{SITE.address}</dd>
                <dt>Timings</dt>
                <dd>{SITE.hours}</dd>
                <dt>WhatsApp</dt>
                <dd>{SITE.whatsappDisplay}</dd>
                <dt>Email</dt>
                <dd>{SITE.email}</dd>
              </dl>
            </div>
            <div className="map-wrap">
              <iframe title="Shop location" src={SITE.mapsEmbed} loading="lazy" />
            </div>
          </Reveal>
        </div>

        <div style={{ height: 80 }} />
      </div>
    </>
  )
}
