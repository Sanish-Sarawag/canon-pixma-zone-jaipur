import { useLocation } from 'react-router-dom'
import { waUrl } from '../lib/format'
import { track } from '../lib/track'
import { WaIcon } from './Icons'

export default function WaFloat() {
  const { pathname } = useLocation()
  const msg = 'Hi, I am on your website and need help choosing a printer.'
  return (
    <a
      className="wa-float"
      href={waUrl(msg)}
      target="_blank"
      rel="noreferrer"
      onClick={() => track.whatsapp({ page: pathname, type: 'floating' })}
      aria-label="Chat on WhatsApp"
    >
      <WaIcon />
    </a>
  )
}
