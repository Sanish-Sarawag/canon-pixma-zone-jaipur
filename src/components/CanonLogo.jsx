import { SITE } from '../lib/site'

/**
 * Reusable Canon PIXMA Zone Jaipur brand lockup.
 *
 * Set `SITE.logoUrl` in `src/lib/site.js` (e.g. '/images/canon-logo.svg') once
 * the client supplies the official Canon India dealer-kit artwork to swap
 * every surface automatically in one line.
 */
export function CanonWordmark({ size = 'md', onDark = false }) {
  if (SITE.logoUrl) {
    return (
      <img
        src={SITE.logoUrl}
        alt="Canon"
        className={`canon-wm-img canon-wm-${size}${onDark ? ' on-dark' : ''}`}
        loading="eager"
        decoding="async"
        draggable={false}
      />
    )
  }
  return (
    <span className={`canon-wm canon-wm-${size}${onDark ? ' on-dark' : ''}`} aria-hidden="true">
      Canon
    </span>
  )
}

export default function CanonLogo({ variant = 'header' }) {
  if (variant === 'footer') {
    return (
      <div className="brand-lockup brand-lockup-footer">
        <div className="brand-lockup-top">
          <CanonWordmark size="lg" onDark />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-sub">PIXMA Zone</span>
        </div>
        <div className="brand-meta-row">
          <span className="brand-city">Jaipur</span>
          <span className="brand-auth-pill">
            {SITE.authorisedConfirmed ? 'Authorised Retail Partner' : 'Independent Retail Store'}
          </span>
        </div>
      </div>
    )
  }

  if (variant === 'preloader') {
    return (
      <div className="brand-lockup brand-lockup-pre">
        <div className="brand-lockup-top">
          <CanonWordmark size="md" />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-sub">PIXMA Zone</span>
        </div>
        <small>{SITE.authorisedConfirmed ? 'Authorised Retail · Jaipur' : 'Independent Retail · Jaipur'}</small>
      </div>
    )
  }

  return (
    <span className="brand-lockup brand-lockup-header">
      <CanonWordmark size="sm" />
      <span className="brand-divider" aria-hidden="true" />
      <span className="brand-text">
        <span className="brand-line">PIXMA Zone</span>
        <small>Jaipur</small>
      </span>
    </span>
  )
}
