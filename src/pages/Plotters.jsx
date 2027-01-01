import { useSearchParams } from 'react-router-dom'
import { visibleMachines, filterMachines } from '../data/registry'
import { CATEGORY_LABELS } from '../data/products'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { SITE } from '../lib/site'
import { inr, waUrl, waButtonLabel } from '../lib/format'
import { track } from '../lib/track'
import Seo from '../components/Seo'
import { localBusinessJsonLd } from '../lib/schema'
import { WaIcon, ProductArt } from '../components/Icons'

// Plotters (and photocopiers) have no public MRP — brief §8.10/§8.11.
// These show the "Get price on WhatsApp" flow until the client gives MRPs.

export default function Plotters() {
  const [params, setParams] = useSearchParams()
  const fam = params.get('family')

  const families = ['imagePROGRAF TC', 'imagePROGRAF TM', 'imagePROGRAF TX', 'imagePROGRAF TZ', 'imagePROGRAF GP', 'imagePROGRAF PRO', 'plotWAVE and colorWAVE']

  const list = filterMachines({ type: 'plotter' })
  const shown = fam ? list.filter((p) => p.family === fam) : list

  return (
    <>
      <Seo
        title="Canon Plotters & Large Format in Jaipur | imagePROGRAF, Price on WhatsApp"
        desc="Canon imagePROGRAF and plotWAVE plotters in Jaipur — price shared on WhatsApp with MRP confirmation from Canon India."
        jsonLd={localBusinessJsonLd()}
      />
      <div className="container">
        <div className="list-head">
          <div className="eyebrow">Large format</div>
          <h1>Plotters</h1>
          <p className="list-sub">
            imagePROGRAF and plotWAVE / colorWAVE — draft to photoreal, up to A0. Canon does not
            publish MRP for these, so we share pricing on WhatsApp.
          </p>
        </div>

        <div className="filters">
          <button
            type="button"
            className={`chip ${!fam ? 'on' : ''}`}
            onClick={() => {
              const p = new URLSearchParams(params)
              p.delete('family')
              setParams(p, { replace: true })
            }}
          >
            All
          </button>
          {families.map((f) => (
            <button
              type="button"
              key={f}
              className={`chip ${fam === f ? 'on' : ''}`}
              onClick={() => {
                const p = new URLSearchParams(params)
                p.set('family', f)
                setParams(p, { replace: true })
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="count-line">{shown.length} plotters · price on request</div>
      </div>

      <div className="container">
        <div className="cards" style={{ padding: '0 0 80px' }}>
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 60}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
        {shown.length === 0 && (
          <div className="list-end" style={{ textAlign: 'center', color: 'var(--ink-3)' }}>
            No plotters in this family yet.
          </div>
        )}
      </div>
    </>
  )
}
