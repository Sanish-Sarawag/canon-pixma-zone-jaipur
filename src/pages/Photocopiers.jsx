import { useSearchParams } from 'react-router-dom'
import { filterMachines } from '../data/registry'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import Seo from '../components/Seo'
import { localBusinessJsonLd } from '../lib/schema'

const RANGES = [
  ['imageRUNNER', 'imageRUNNER'],
  ['imageRUNNER ADVANCE DX', 'imageRUNNER ADVANCE DX'],
  ['imageFORCE colour', 'imageFORCE (colour)'],
  ['imageFORCE B&W', 'imageFORCE (B&W)'],
]

export default function Photocopiers() {
  const [params, setParams] = useSearchParams()
  const range = params.get('range')

  const list = filterMachines({ type: 'photocopier' })
  const shown = range ? list.filter((p) => p.range === range) : list

  return (
    <>
      <Seo
        title="Canon Photocopiers in Jaipur | imageRUNNER & imageFORCE, Price on WhatsApp"
        desc="Canon imageRUNNER and imageFORCE photocopiers in Jaipur — pricing shared on WhatsApp with MRP confirmation from Canon India."
        jsonLd={localBusinessJsonLd()}
      />
      <div className="container">
        <div className="list-head">
          <div className="eyebrow">Office MFPs</div>
          <h1>Photocopiers</h1>
          <p className="list-sub">
            imageRUNNER, imageFORCE and imageRUNNER ADVANCE DX — compact to high volume. Pricing is
            shared on WhatsApp.
          </p>
        </div>

        <div className="filters">
          <button
            type="button"
            className={`chip ${!range ? 'on' : ''}`}
            onClick={() => {
              const p = new URLSearchParams(params)
              p.delete('range')
              setParams(p, { replace: true })
            }}
          >
            All
          </button>
          {RANGES.map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={`chip ${range === key ? 'on' : ''}`}
              onClick={() => {
                const p = new URLSearchParams(params)
                p.set('range', key)
                setParams(p, { replace: true })
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="count-line">{shown.length} machines · price on request</div>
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
            No machines in this range yet.
          </div>
        )}
      </div>
    </>
  )
}
