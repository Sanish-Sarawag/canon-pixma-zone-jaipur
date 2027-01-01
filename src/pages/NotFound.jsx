import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { websiteJsonLd } from '../lib/schema'

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found — Canon PIXMA Zone Jaipur" jsonLd={websiteJsonLd()} />
      <div className="container" style={{ padding: '110px 0', textAlign: 'center' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>404</div>
      <h1 style={{ fontSize: 'clamp(36px,5vw,64px)', marginBottom: 14 }}>This page slipped off the page.</h1>
      <p style={{ color: 'var(--ink-2)', maxWidth: 420, margin: '0 auto 28px' }}>
        The link you followed does not exist. Browse the catalogue or message us on WhatsApp.
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-dark">Back to home</Link>
        <Link to="/printers" className="btn btn-ghost">See printers</Link>
      </div>
    </div>
    </>
  )
}
