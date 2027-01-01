import { Link } from 'react-router-dom'
import { SITE, activeTagline, MRP_CHECKED_NOTE } from '../lib/site'
import { inr, waUrl } from '../lib/format'
import { track } from '../lib/track'
import CanonLogo from './CanonLogo'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <CanonLogo variant="footer" />
            <p style={{ maxWidth: 300, marginBottom: 14 }}>{activeTagline()}</p>
            <p style={{ marginBottom: 14 }}>{SITE.address}</p>
            <a
              href={waUrl('Hi, I am on your website and need help choosing a printer.')}
              target="_blank"
              rel="noreferrer"
              onClick={() => track.whatsapp({ page: location.pathname, type: 'footer' })}
              style={{ color: '#fff', fontWeight: 700 }}
            >
              WhatsApp: {SITE.whatsappDisplay}
            </a>
          </div>
          <div>
            <h5>Shop</h5>
            <Link to="/printers">Printers</Link>
            <Link to="/ink-toner">Ink and Toner</Link>
            <Link to="/plotters">Plotters</Link>
            <Link to="/photocopiers">Photocopiers</Link>
            <Link to="/scanners">Scanners</Link>
          </div>
          <div>
            <h5>Help</h5>
            <Link to="/services">Services</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/services#faq">FAQ</Link>
            <a href="/privacy.html">Privacy policy</a>
          </div>
          <div>
            <h5>Visit</h5>
            <p>{SITE.address}</p>
            <p style={{ marginTop: 10 }}>{SITE.hours}</p>
            <a
              href={SITE.directionsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => track.directions()}
              style={{ color: '#fff', fontWeight: 700, marginTop: 10, display: 'inline-block' }}
            >
              Get directions →
            </a>
          </div>
        </div>
        <div className="footer-note">
          <p>
            <strong>MRP note:</strong> All prices are Maximum Retail Prices (MRP, inclusive of all
            taxes) as listed by Canon India, checked on {SITE.mrpCheckedNote}. Canon may change them
            without notice; confirm the final price on WhatsApp before purchase.
          </p>
          <p style={{ marginTop: 12 }}>
            <strong>Affiliation &amp; Trademark:</strong> Canon, PIXMA, MAXIFY, imageCLASS,
            imagePROGRAF, imageRUNNER, imageFORCE, CanoScan and SELPHY are registered trademarks of
            Canon Inc. or Canon India Pvt. Ltd.{' '}
            {SITE.authorisedConfirmed
              ? 'This website is operated by an independent authorised retail outlet and is not owned or operated by Canon Inc. or Canon India Pvt. Ltd.'
              : 'This website is operated by an independent retail store in Jaipur and is not owned, operated, or endorsed by Canon Inc. or Canon India Pvt. Ltd.'}
          </p>
          <p style={{ marginTop: 12 }}>© {new Date().getFullYear()} Canon PIXMA Zone Jaipur</p>
        </div>
      </div>
    </footer>
  )
}
