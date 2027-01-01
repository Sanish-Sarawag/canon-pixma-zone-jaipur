import ListPage from '../components/ListPage'
import Seo from '../components/Seo'
import { localBusinessJsonLd } from '../lib/schema'

// Brief §6 category filters: type (above), plus functions, Wi-Fi, colour/mono,
// A4/A3 and price range. Each group is single-select; tap again to clear.
const FILTER_GROUPS = [
  {
    key: 'fns',
    label: 'Functions',
    options: [
      { v: 'scan', label: 'Scan' },
      { v: 'copy', label: 'Copy' },
      { v: 'fax', label: 'Fax' },
    ],
  },
  { key: 'wifi', label: 'Connectivity', options: [{ v: true, label: 'Wi-Fi' }] },
  {
    key: 'colour',
    label: 'Output',
    options: [
      { v: 'colour', label: 'Colour' },
      { v: 'mono', label: 'Black & white' },
    ],
  },
  {
    key: 'size',
    label: 'Paper',
    options: [
      { v: 'A4', label: 'A4' },
      { v: 'A3', label: 'A3' },
    ],
  },
  {
    key: 'price',
    label: 'Price',
    options: [
      { v: 'lt10k', label: 'Under ₹10k' },
      { v: '10-50k', label: '₹10k–50k' },
      { v: '50k+', label: 'Over ₹50k' },
    ],
  },
]

export default function Printers() {
  return (
    <>
      <Seo
        title="Canon Printers Price in Jaipur | MRP List — Canon PIXMA Zone"
        desc="Every Canon PIXMA, MAXIFY, SELPHY and imageCLASS printer with MRP in Jaipur. See the price, then ask us on WhatsApp."
        jsonLd={localBusinessJsonLd()}
      />
      <ListPage
        title="Printers"
        sub="PIXMA ink tank, cartridge, photo and A3, MAXIFY and imageCLASS laser — every machine with its MRP, inclusive of all taxes."
        kind="machine"
        searchKey="type"
        filterLabels={{
          'ink-tank': 'Ink Tank',
          cartridge: 'Cartridge',
          photo: 'Photo & A3',
          maxify: 'MAXIFY',
          laser: 'Laser',
          scanner: 'Scanners',
        }}
        filterGroups={FILTER_GROUPS}
      />
    </>
  )
}
