import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { findProduct, matchingConsumables, visibleMachines, visibleConsumables } from '../data/registry'
import { CATEGORY_LABELS, CONSUMABLE_SUB_LABELS, MRP_CHECKED } from '../data/products'
import { inr, waUrl, waButtonLabel } from '../lib/format'
import { track } from '../lib/track'
import { SITE } from '../lib/site'
import { PRODUCT_IMAGES } from '../data/product-images'
import { storyFor } from '../data/storylines'
import Seo from '../components/Seo'
import { localBusinessJsonLd, productJsonLd, breadcrumbJsonLd } from '../lib/schema'
import Tilt from '../components/Tilt'
import Reveal from '../components/Reveal'
import ProductCard from '../components/ProductCard'
import { WaIcon, CheckIcon } from '../components/Icons'
import ProductVisual from '../components/ProductVisual'

export default function Product() {
  const { id } = useParams()
  const p = findProduct(id)
  const artRef = useRef()
  const ctaRef = useRef()
  const [barOn, setBarOn] = useState(false)

  // Track product view (brief §9 events: product view).
  useEffect(() => {
    if (p) {
      track.productView?.(p)
      window.dataLayer?.push({ event: 'product_view', product: p.name, category: p.category, mrp: p.mrp })
    }
  }, [p])

  // Apple reference (brief §4): "the price and buy button stay on screen."
  // On mobile and for reduced-motion users the bar is always fixed. On desktop
  // it slides up once the inline "Enquire" CTA scrolls out of view and then
  // stays pinned, so MRP + WhatsApp are never more than one scroll away.
  useEffect(() => {
    setBarOn(false)
    const always =
      matchMedia('(max-width: 860px)').matches ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    if (always) {
      setBarOn(true)
      return
    }
    const cta = ctaRef.current
    if (!cta) return
    const io = new IntersectionObserver(
      ([e]) => setBarOn(!e.isIntersecting),
      { threshold: 0, rootMargin: '-130px 0px 0px 0px' }
    )
    io.observe(cta)
    return () => io.disconnect()
  }, [id])

  // 3D tilt + moving light on the large photo (brief §6 product page).
  const onMove = (e) => {
    const el = artRef.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.transform = `rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg)`
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const onLeave = () => {
    if (artRef.current) artRef.current.style.transform = ''
  }

  if (!p) return <NotFoundInline />

  // Brief §9 title pattern: "Canon PIXMA G3730 Price in Jaipur | MRP ₹16,295"
  const catRoute =
    p.category === 'plotter'
      ? '/plotters'
      : p.category === 'photocopier'
        ? '/photocopiers'
        : p.category === 'scanner'
          ? '/scanners'
          : p.kind === 'consumable'
            ? '/ink-toner'
            : '/printers'
  const seoTitle = `${p.name} Price in Jaipur | ${p.mrp != null ? `MRP ${inr(p.mrp)}` : 'MRP on WhatsApp'}`

  const matches = matchingConsumables(p.model)

  // Similar products: same category, different id, up to 4.
  const similar = visibleMachines
    .filter((x) => x.id !== p.id && x.category === p.category)
    .slice(0, 4)

  const tag =
    p.kind === 'consumable' ? CONSUMABLE_SUB_LABELS[p.subcategory] || 'Ink & Toner' : CATEGORY_LABELS[p.category]

  const openWa = (btnLabel) => {
    const msg = p.kind === 'consumable'
      ? p.mrp != null
        ? `Hi, I need ${p.name} (MRP ${inr(p.mrp)}). Is it available?`
        : `Hi, please share the price of the ${p.name}.`
      : p.mrp != null
        ? `Hi, I want to know about the ${p.name} (MRP ${inr(p.mrp)}). Is it available?`
        : `Hi, please share the price of the ${p.name}.`
    track.whatsapp({ product: p.name, category: p.category, mrp: p.mrp, page: location.pathname, type: 'product' })
    window.open(waUrl(msg, location.href), '_blank')
  }

  return (
    <>
      <Seo
        title={seoTitle}
        desc={p.short ? `${p.name} at ${p.mrp != null ? inr(p.mrp) : 'MRP on WhatsApp'} — Jaipur. ${p.short}` : undefined}
        image={PRODUCT_IMAGES[p.id]}
        jsonLd={[
          productJsonLd(p),
          localBusinessJsonLd(),
          breadcrumbJsonLd([
            { name: 'Home', href: '/' },
            { name: tag, href: catRoute },
            { name: p.model || p.name },
          ]),
        ]}
      />
      <div className="container ppd">
        <div className="breadcrumbs">
          <Link to="/">Home</Link> / <Link to={catRoute}>{tag}</Link> / {p.model}
        </div>

        <div className="ppd-grid">
          <div className="ppd-art">
            {/* The Watch reference (brief §4): huge type behind the object.
              Only on short, clean model codes — long corporate codes (plotters,
              copiers, doc scanners) would look busy, which the brief forbids. */}
            {p.model && p.model.length <= 9 && !p.model.includes(' ') && (
              <div className="ppd-model" aria-hidden>
                <span>{p.model}</span>
              </div>
            )}
            <div
              ref={artRef}
              className="ppd-art-in"
              onMouseMove={onMove}
              onMouseLeave={onLeave}
            >
              <div className="shine" />
              <ProductVisual p={p} />
            </div>
          </div>

          <div>
            <div className="eyebrow">{tag}</div>
            <h1>{p.name}</h1>
            <p className="benefit">{p.short}</p>

            <div className="ppd-price">
              {p.mrp != null ? (
                <>
                  <span className="v">{inr(p.mrp)}</span>
                  <span className="note">MRP, incl. all taxes</span>
                </>
              ) : (
                <span className="v" style={{ fontSize: 26 }}>
                  Price on request
                </span>
              )}
            </div>
            <p className="ppd-checked">
              {p.mrp != null ? `MRP last checked on ${SITE.mrpCheckedNote}` : 'We share the exact price on WhatsApp.'}
            </p>

            <div className="ppd-cta" ref={ctaRef}>
              <button type="button" className="btn btn-accent btn-full" onClick={() => openWa('enquire')}>
                <WaIcon /> {waButtonLabel(p, p.kind === 'consumable' ? 'consumable' : 'product')}
              </button>
              {p.kind !== 'consumable' && (
                <Link className="btn btn-ghost" to="/ink-toner">
                  Matching inks
                </Link>
              )}
            </div>

            {p.features && p.features.length > 0 && (
              <div className="feat-story">
                <div className="eyebrow" style={{ marginBottom: 6 }}>What you get</div>
                {p.features.slice(0, 6).map((f, i) => (
                  <Reveal key={f} delay={i * 90}>
                    <div className="feat-line">
                      <span className="feat-n">{String(i + 1).padStart(2, '0')}</span>
                      <span className="feat-ic">
                        <CheckIcon width={17} height={17} />
                      </span>
                      <span className="feat-text">{f}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}

            {p.specs && Object.keys(p.specs).length > 0 && (
              <div className="sub-block" id="closer-spec">
                <h3>Specifications</h3>
                <table className="spec-table">
                  <tbody>
                    {Object.entries(p.specs).map(([k, v]) => (
                      <tr key={k}>
                        <td>{k}</td>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Apple reference (brief §4): "selling one device by scroll" — a full-width
            product-story band. Big bold benefit line, then quiet specifics. Every
            word comes from product data we already have; no unverified marketing. */}
        {p.kind === 'machine' && (
          <div className="story" id="closer-story">
            <div className="story-k">Take a closer look</div>
            <h2 className="story-claim">{storyFor(p) || p.short}</h2>
            <p className="story-sub">
              {(p.features || []).slice(0, 3).join(' · ')}
              {SITE.authorisedConfirmed
                ? " — sourced through Canon India's authorised dealer network and covered by standard Canon India warranty."
                : ' — genuine sealed Canon product covered by standard Canon India warranty.'}
            </p>
          </div>
        )}

        {/* Matching inks / toners, each with its own WhatsApp button */}
        {p.kind === 'machine' && matches.length > 0 && (
          <div className="sub-block" id="closer-inks">
            <h3>Matching inks &amp; toners</h3>
            <p className="sub-lede">The genuine Canon consumables that fit this machine.</p>
            <div className="cards">
              {matches.slice(0, 4).map((c) => (
                <ConsumableRow key={c.id} c={c} />
              ))}
            </div>
          </div>
        )}

        {/* Similar products */}
        {similar.length > 0 && (
          <div className="sub-block" id="closer-similar">
            <h3>Similar {tag.toLowerCase()}</h3>
            <p className="sub-lede">Other machines you may be comparing.</p>
            <div className="cards">
              {similar.map((x) => (
                <ProductCard key={x.id} p={x} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fixed buy bar with MRP (brief §6 + Apple "price + buy stay on screen") */}
      <div className={`buybar${barOn ? ' show' : ''}`}>
        <div className="bp">
          {p.mrp != null ? inr(p.mrp) : 'Price on request'}
          <small>MRP, incl. all taxes</small>
        </div>
        <button type="button" className="btn btn-accent btn-sm" onClick={() => openWa('enquire')}>
          <WaIcon /> {waButtonLabel(p, p.kind === 'consumable' ? 'consumable' : 'product')}
        </button>
      </div>
    </>
  )
}

function ConsumableRow({ c }) {
  const open = () => {
    track.whatsapp({ product: c.name, category: 'consumable', mrp: c.mrp, page: location.pathname, type: 'consumable' })
    const msg = c.mrp != null ? `Hi, I need ${c.name} (MRP ${inr(c.mrp)}). Is it available?` : `Hi, please share the price of the ${c.name}.`
    window.open(waUrl(msg, location.href), '_blank')
  }
  return (
    <div className="card" style={{ height: 'auto' }}>
      <div className="card-in" style={{ height: 'auto' }}>
        <div className="shine" />
        <div className="art">
          <ProductVisual p={c} />
        </div>
        <div className="tag">{CONSUMABLE_SUB_LABELS[c.subcategory] || 'Ink & Toner'}</div>
        <h4>{c.name}</h4>
        <p className="one">{c.yield ? `${c.yield} · ` : ''}{(c.fits || []).join(', ')}</p>
        <div className="price-row">
          {c.mrp != null ? <div className="mrp">{inr(c.mrp)}<small>MRP, incl. taxes</small></div> : <div className="mrp-ask">Price on request</div>}
        </div>
        <button type="button" className="btn btn-dark btn-sm wa" onClick={open} style={{ marginTop: 12, justifyContent: 'center' }}>
          <WaIcon /> {waButtonLabel(c, 'consumable')}
        </button>
      </div>
    </div>
  )
}

// A bad /product/… id shows the same polished 404 as the route, not a bare word.
function NotFoundInline() {
  return (
    <div className="container" style={{ padding: '110px 0', textAlign: 'center' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>Not found</div>
      <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', marginBottom: 14 }}>This machine is not in our catalogue.</h1>
      <p style={{ color: 'var(--ink-2)', maxWidth: 440, margin: '0 auto 28px' }}>
        The link you followed does not exist. Browse the full range or ask us on WhatsApp and we will find it for you.
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/printers" className="btn btn-dark">See printers</Link>
        <Link to="/" className="btn btn-ghost">Back to home</Link>
      </div>
    </div>
  )
}
