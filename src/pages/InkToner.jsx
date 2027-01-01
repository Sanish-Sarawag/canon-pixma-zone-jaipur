import { lazy, Suspense } from 'react'
import ListPage from '../components/ListPage'
import Seo from '../components/Seo'
import { INK_BOTTLES } from '../data/inkBottles'

const InkBottles3D = lazy(() => import('../components/InkBottles3D'))
import { waUrl } from '../lib/format'
import { track } from '../lib/track'
import { useTheme } from '../lib/theme'
import { WaIcon } from '../components/Icons'
import { localBusinessJsonLd } from '../lib/schema'

export default function InkToner() {
  const { ink, setInk } = useTheme()
  const activeBottle = ink === 'red' ? null : ink
  const meta = INK_BOTTLES.find((b) => b.key === activeBottle) || INK_BOTTLES[0]

  const pickBottle = (key) => {
    setInk(key)
  }

  const orderBottle = () => {
    track.whatsapp({
      product: `Canon ${meta.code} ${meta.name}`,
      category: 'ink-bottle',
      mrp: meta.mrpNote,
      page: location.pathname,
      type: 'consumable',
    })
    window.open(
      waUrl(`Hi, I need Canon ${meta.code} ${meta.name} ink (MRP ${meta.mrpNote}). Is it available?`, location.href),
      '_blank'
    )
  }

  return (
    <>
      <Seo
        title="Canon Ink & Toner in Jaipur | GI Series, Cartridges & Toner MRP"
        desc="Genuine Canon ink bottles, cartridges and laser toners at MRP in Jaipur — with page yield and the exact fitting printer."
        jsonLd={localBusinessJsonLd()}
      />

      {/* Interactive 3D CMYK Bottles showcase banner on Ink & Toner page */}
      <section className="section-dark ink-page-hero">
        <div className="ink-ambient" aria-hidden />
        <div className="container ink-page-hero-in">
          <div className="ink-page-hero-copy">
            <div className="eyebrow">Genuine Canon Supplies</div>
            <h1>Four colours. One standard.</h1>
            <p className="lede">
              Click any 3D ink bottle to apply its theme across the whole site and inspect GI-71 yields and MRP.
            </p>
            <div className="ibb-swatches" style={{ marginTop: 22 }}>
              {INK_BOTTLES.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  className={`ibb-pill${activeBottle === b.key && ink === b.key ? ' is-active' : ''}`}
                  onClick={() => pickBottle(b.key)}
                >
                  <span className="ibb-dot" style={{ background: b.key === 'K' ? '#5a606c' : b.hex }} />
                  <span>{b.name}</span>
                </button>
              ))}
              <button
                type="button"
                className={`ibb-pill${ink === 'red' ? ' is-active' : ''}`}
                onClick={() => setInk('red')}
              >
                <span className="ibb-dot" style={{ background: '#cc0000' }} />
                <span>Red</span>
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginTop: 18 }}>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: 700 }}>
                {meta.code} · {meta.yield} · MRP {meta.mrpNote}
              </span>
              <button type="button" className="btn btn-accent btn-sm" onClick={orderBottle}>
                <WaIcon /> Order {meta.code}
              </button>
            </div>
          </div>
          <div className="ink-page-hero-3d">
            <Suspense fallback={<div className="ink-3d-stage" style={{ minHeight: 280 }} aria-hidden="true" />}>
              <InkBottles3D selectedKey={activeBottle} onSelect={pickBottle} />
            </Suspense>
          </div>
        </div>
      </section>

      <ListPage
        title="Ink and Toner"
        sub="Genuine Canon ink bottles, cartridges and laser toners — each with its MRP and page yield."
        kind="consumable"
        searchKey="sub"
        filterLabels={{
          'ink-bottle': 'Ink Bottles',
          'ink-cartridge': 'Cartridges',
          toner: 'Laser Toner',
          'print-head': 'Print Heads',
          maintenance: 'Maintenance',
          paper: 'Photo Paper',
        }}
        groupBy="subcategory"
      />
    </>
  )
}
