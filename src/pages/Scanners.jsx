import { useSearchParams } from 'react-router-dom'
import { filterMachines } from '../data/registry'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import Seo from '../components/Seo'
import { localBusinessJsonLd } from '../lib/schema'

const TYPES = [
  ['Flatbed', 'Flatbed'],
  ['Document', 'Document'],
  ['Cheque', 'Cheque'],
  ['Accessory', 'Accessory'],
]

export default function Scanners() {
  const [params, setParams] = useSearchParams()
  const type = params.get('type')

  const list = filterMachines({ type: 'scanner' })
  const shown = type ? list.filter((p) => p.type === type) : list

  return (
    <>
      <Seo
        title="Canon Scanners in Jaipur | LiDE, DR & ScanFront, MRP & Price on WhatsApp"
        desc="Canon flatbed, document and cheque scanners in Jaipur — LiDE 300 and LiDE 400 at MRP, all other models priced on WhatsApp."
        jsonLd={localBusinessJsonLd()}
      />
      <div className="container">
        <div className="list-head">
          <div className="eyebrow">Scanning</div>
          <h1>Scanners</h1>
          <p className="list-sub">
            Flatbed, document, cheque and office scanners. Two have a published MRP; the rest we
            price on WhatsApp.
          </p>
        </div>

        <div className="filters">
          <button
            type="button"
            className={`chip ${!type ? 'on' : ''}`}
            onClick={() => {
              const p = new URLSearchParams(params)
              p.delete('type')
              setParams(p, { replace: true })
            }}
          >
            All
          </button>
          {TYPES.map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={`chip ${type === key ? 'on' : ''}`}
              onClick={() => {
                const p = new URLSearchParams(params)
                p.set('type', key)
                setParams(p, { replace: true })
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="count-line">{shown.length} scanners</div>
      </div>

      <div className="container">
        <div className="cards" style={{ padding: '0 0 80px' }}>
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 60}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </>
  )
}
