import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { filterMachines, filterConsumables } from '../data/registry'
import { waUrl } from '../lib/format'
import { track } from '../lib/track'
import ProductCard from './ProductCard'
import Reveal from './Reveal'
import { WaIcon } from './Icons'

/**
 * Generic catalogue page — brief §6 "Category page":
 * filters (type, functions, Wi-Fi, colour/mono, A4/A3, price range),
 * sort (popular, price ↑, price ↓), and product cards.
 */
export default function ListPage({
  title,
  sub,
  list,
  kind = 'machine',
  filters = {},
  searchKey = 'type',
  filterLabels = {},
  showConsumableSort = false,
  // Optional extra filter groups (brief §6: functions, Wi-Fi, colour/mono,
  // A4/A3, price range). Each group = { label, key, options:[{v, label}] }.
  filterGroups = [],
  // Optional "store aisle" grouping (brief §9: Ink & Toner reads like aisles,
  // not a wall). A product field (e.g. 'subcategory') to group the cards under
  // sticky section labels, using `filterLabels` for the group names. Machines
  // leave this unset and keep the flat grid.
  groupBy = null,
}) {
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState(params.get('sort') || 'popular')
  // Active value per extra filter group (only machine pages pass these).
  const [extras, setExtras] = useState({})
  // Client-side search across name + model (composes with the chips above).
  const [q, setQ] = useState('')

  const toggleExtra = (key, v) =>
    setExtras((s) => {
      const next = { ...s }
      if (next[key] === v) delete next[key]
      else next[key] = v
      return next
    })

  const filtered = useMemo(() => {
    const f = { ...filters, ...extras }
    const t = params.get(searchKey)
    if (t) f[searchKey === 'type' ? 'type' : 'sub'] = t
    f.sort = sort
    let out = kind === 'consumable' ? filterConsumables(f) : filterMachines(f)
    const needle = q.trim().toLowerCase()
    if (needle)
      out = out.filter((p) => `${p.name} ${p.model}`.toLowerCase().includes(needle))
    return out
  }, [kind, filters, params, sort, extras, q])

  // Reset every filter at once (type/sub param, extra chips, sort, search).
  const clearAll = () => {
    const p = new URLSearchParams(params)
    p.delete(searchKey)
    p.delete('sort')
    setParams(p, { replace: true })
    setExtras({})
    setQ('')
    setSort('popular')
  }

  const setType = (v) => {
    const p = new URLSearchParams(params)
    if (v) p.set(searchKey, v)
    else p.delete(searchKey)
    setParams(p, { replace: true })
  }

  // "Store aisle" grouping: when `groupBy` is set (Ink & Toner), bucket the
  // filtered cards under that product field, labelled via filterLabels, in the
  // order the labels declare (so Ink Bottles → Cartridges → Toner → …).
  const groups = useMemo(() => {
    if (!groupBy || !filterLabels) return null
    const byKey = {}
    for (const p of filtered) (byKey[p[groupBy]] || (byKey[p[groupBy]] = [])).push(p)
    return Object.entries(filterLabels)
      .filter(([k]) => byKey[k] && byKey[k].length)
      .map(([k, label]) => ({ key: k, label, items: byKey[k] }))
  }, [filtered, groupBy, filterLabels])

  return (
    <>
      <div className="container">
        <div className="list-head">
          <div className="eyebrow">{kind === 'consumable' ? 'Ink and Toner' : 'Catalogue'}</div>
          <h1>{title}</h1>
          <p className="list-sub">{sub}</p>
        </div>

        <div className="filters">
          {filterLabels &&
            Object.entries(filterLabels).map(([v, label]) => (
              <button
                type="button"
                key={v}
                className={`chip ${params.get(searchKey) === v ? 'on' : ''}`}
                onClick={() => setType(v)}
              >
                {label}
              </button>
            ))}
          {(params.get(searchKey) || Object.keys(extras).length || q) && (
            <button type="button" className="chip" onClick={clearAll}>
              Clear all
            </button>
          )}
          {/* client-side search across name + model; composes with the chips
              above and fires track.search (brief §9) on submit */}
          <form
            className="list-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (q.trim()) track.search(q.trim())
            }}
          >
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${title.toLowerCase() || 'products'} by name or model`}
              aria-label={`Search ${title || 'products'}`}
            />
          </form>
          {filterGroups.length > 0 && (
            <div className="filter-extra">
              {filterGroups.map((g) => (
                <span key={g.key} className="filter-group">
                  <span className="filter-group-label">{g.label}</span>
                  {g.options.map((o) => (
                    <button
                      type="button"
                      key={o.v}
                      className={`fchip ${extras[g.key] === o.v ? 'on' : ''}`}
                      onClick={() => toggleExtra(g.key, o.v)}
                    >
                      {o.label}
                    </button>
                  ))}
                </span>
              ))}
            </div>
          )}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            style={{ marginLeft: 'auto' }}
          >
            <option value="popular">Most popular</option>
            <option value="asc">Price: low to high</option>
            <option value="desc">Price: high to low</option>
          </select>
        </div>

        <div className="count-line">
          {filtered.length} {kind === 'consumable' ? 'product' : 'machine'}
          {filtered.length === 1 ? '' : 's'}
          {(params.get(searchKey) || q || Object.keys(extras).length) ? ' (filtered)' : ''}
        </div>
      </div>

      <div className="container">
        {groups ? (
          /* store-aisle layout: each subcategory under a sticky label */
          <div className="aisles" style={{ padding: '0 0 80px' }}>
            {groups.map((g) => (
              <section key={g.key} className="aisle">
                <div className="aisle-label">
                  <span>{g.label}</span>
                  <small>{g.items.length}</small>
                </div>
                <div className="cards">
                  {g.items.map((p, i) => (
                    <Reveal key={p.id} delay={Math.min(i, 4) * 60}>
                      <ProductCard p={p} />
                    </Reveal>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="cards" style={{ padding: '0 0 80px' }}>
            {filtered.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 4) * 60}>
                <ProductCard p={p} />
              </Reveal>
            ))}
          </div>
        )}
        {filtered.length === 0 && (
          <div
            className="list-end"
            style={{ textAlign: 'center', color: 'var(--ink-3)', padding: '60px 0 40px' }}
          >
            <h3 style={{ fontSize: 22, color: 'var(--ink)', marginBottom: 8 }}>
              Nothing matches those filters.
            </h3>
            <p style={{ maxWidth: 420, margin: '0 auto 22px', lineHeight: 1.5 }}>
              Clear the filters to see the whole range, or tell us what you're after and we'll find
              the right one.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-ghost" onClick={clearAll}>
                Clear all filters
              </button>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => {
                  track.whatsapp({ page: location.pathname, type: 'list-empty', search: q || undefined })
                  window.open(
                    waUrl(`Hi, I couldn't find what I was looking for on the ${title} page${q ? ` (I searched for "${q}")` : ''}. Can you help me find it?`, location.href),
                    '_blank'
                  )
                }}
              >
                <WaIcon /> Message us on WhatsApp and we'll find it
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
