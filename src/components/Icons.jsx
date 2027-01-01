// Clean, single-stroke product art per brief §5: same style, same scale,
// transparent background, soft shadow is applied by the card.
const S = (p) => ({
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...p,
})

export const WaIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.73.45 3.42 1.3 4.93L2 22l5.25-1.37a9.86 9.86 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.1c-1.52 0-3.02-.4-4.34-1.15a1.2 1.2 0 0 0-.6-.17l-3.06.8.82-2.97a1.2 1.2 0 0 0-.13-.65 8.03 8.03 0 0 1-1.26-4.25c0-4.45 3.63-8.08 8.08-8.08 2.16 0 4.18.84 5.71 2.37a8.01 8.01 0 0 1 2.36 5.71c0 4.45-3.63 8.08-8.08 8.08l.54.06Zm4.43-6.04c-.24-.12-1.43-.7-1.66-.79-.23-.08-.4-.12-.55.12-.16.24-.6.78-.73.94-.13.16-.29.18-.53.1-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.35-1.67-.14-.24-.02-.37.1-.5.12-.12.25-.3.37-.44.13-.14.17-.24.25-.4.08-.17.04-.31-.02-.44-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.4-.55-.41l-.47-.01c-.16 0-.43.06-.65.3-.22.24-.85.82-.85 2.01 0 1.19.87 2.34.99 2.5.12.16 1.69 2.57 4.14 3.61.58.25 1.04.39 1.39.5.58.19 1.11.16 1.53.1.47-.07 1.43-.58 1.63-1.15.2-.56.2-1.04.14-1.14-.06-.09-.22-.16-.46-.28Z" />
  </svg>
)

export const CheckIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M4.5 12.5 9.8 18 19.5 6.5" />
  </svg>
)

export const WifiIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M3.5 9.5a13.5 13.5 0 0 1 17 0M6.2 13a9 9 0 0 1 11.6 0M8.9 16.4a4.5 4.5 0 0 1 6.2 0" />
    <circle cx="12" cy="19.6" r="1.3" fill="currentColor" stroke="none" />
  </svg>
)

export const ScanIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16" />
  </svg>
)

export const DropIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M12 3.5s6 6.6 6 11a6 6 0 1 1-12 0c0-4.4 6-11 6-11Z" />
  </svg>
)

export const BoltIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M13 3 5.5 13.5h5L11 21l7.5-10.5h-5L13 3Z" />
  </svg>
)

export const ShieldIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M12 3.5 19 6v6c0 4.5-3 7.5-7 9.5-4-2-7-5-7-9.5V6l7-2.5Z" />
  </svg>
)

export const PhoneIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M6.8 4.5c.7.9 1.2 2 1.4 3.1L6.3 8.7c-.5.5-.5 1.3 0 1.8 1.3 1.7 3 3.4 4.8 4.6.5.4 1.3.4 1.8 0l1.2-1.7c1.1.2 2.2.7 3.2 1.3.6.5.6 1.4.1 2l-1.5 1.5c-.9.9-2.3 1.1-3.4.5-5-2.7-8.7-6.4-11.4-11.4-.6-1.1-.4-2.5.5-3.4L6.4 3c.6-.5 1.5-.5 2 .1l.4 1.4Z" transform="translate(2.2 1.4) scale(.92)" />
  </svg>
)

export const PinIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <path d="M12 21.5s-6.5-5.7-6.5-10.4A6.5 6.5 0 0 1 12 4.5a6.5 6.5 0 0 1 6.5 6.6c0 4.7-6.5 10.4-6.5 10.4Z" />
    <circle cx="12" cy="11" r="2.4" />
  </svg>
)

export const ClockIcon = (p) => (
  <svg viewBox="0 0 24 24" {...S(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)

/* ---- category product art (geometric, same scale/angle family) ---- */

export const ArtInkTank = ({ size = 120 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden>
    <rect x="14" y="8" width="92" height="46" rx="8" {...S({})} />
    <path d="M34 22h52" {...S({ strokeWidth: 2 })} />
    <rect x="26" y="34" width="14" height="14" rx="3" {...S({ strokeWidth: 2 })} />
    <circle cx="33" cy="41" r="3.4" fill="var(--c-cyan)" stroke="none" />
    <rect x="44" y="34" width="14" height="14" rx="3" {...S({ strokeWidth: 2 })} />
    <circle cx="51" cy="41" r="3.4" fill="var(--c-magenta)" stroke="none" />
    <rect x="62" y="34" width="14" height="14" rx="3" {...S({ strokeWidth: 2 })} />
    <circle cx="69" cy="41" r="3.4" fill="var(--c-yellow)" stroke="none" />
    <rect x="80" y="34" width="14" height="14" rx="3" {...S({ strokeWidth: 2 })} />
    <circle cx="87" cy="41" r="3.4" fill="var(--c-black)" stroke="none" />
    <path d="M40 54v14a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4V54" {...S({})} />
    <rect x="48" y="58" width="24" height="8" rx="3" {...S({ strokeWidth: 2 })} />
  </svg>
)

export const ArtLaser = ({ size = 120 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden>
    <rect x="18" y="26" width="84" height="34" rx="7" {...S({})} />
    <path d="M40 26V18a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v8" {...S({})} />
    <rect x="34" y="52" width="52" height="12" rx="3" {...S({ strokeWidth: 2 })} />
    <path d="M44 58h32" {...S({ strokeWidth: 2 })} />
    <circle cx="94" cy="36" r="3" fill="currentColor" stroke="none" />
    <circle cx="94" cy="46" r="2.2" fill="var(--accent)" stroke="none" />
  </svg>
)

export const ArtPhoto = ({ size = 120 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden>
    <rect x="24" y="20" width="72" height="44" rx="7" {...S({})} />
    <rect x="36" y="30" width="48" height="30" rx="4" {...S({ strokeWidth: 2 })} />
    <circle cx="48" cy="38" r="3" fill="var(--c-yellow)" stroke="none" />
    <path d="M38 56l10-9 8 7 6-5 8 7" {...S({ strokeWidth: 2 })} />
    <path d="M52 20V12h16v8" {...S({ strokeWidth: 2 })} />
  </svg>
)

export const ArtInkBottle = ({ size = 120, color = 'var(--c-cyan)' }) => (
  <svg width={size * 0.42} height={size * 0.72} viewBox="0 0 50 86" aria-hidden>
    <path d="M20 6h10v8l6 6c2.5 2.5 4 6 4 9.6V66a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V29.6c0-3.6 1.5-7.1 4-9.6l6-6V6Z" {...S({})} />
    <path d="M12 40h26v34h-26z" fill={color} stroke="none" opacity="0.85" />
    <rect x="24" y="0" width="2" height="4" fill="none" stroke="none" />
  </svg>
)

export const ArtPlotter = ({ size = 120 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden>
    <rect x="10" y="30" width="100" height="30" rx="6" {...S({})} />
    <path d="M30 30V20h60v10" {...S({})} />
    <path d="M18 45h60" {...S({ strokeWidth: 2 })} stroke="var(--c-cyan)" />
    <path d="M18 52h44" {...S({ strokeWidth: 2 })} stroke="var(--c-magenta)" />
    <path d="M44 60v12a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V60" {...S({ strokeWidth: 2 })} />
  </svg>
)

export const ArtCopier = ({ size = 120 }) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 120 92" aria-hidden>
    <rect x="22" y="34" width="76" height="44" rx="7" {...S({})} />
    <path d="M32 34V20a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v14" {...S({})} />
    <rect x="38" y="44" width="44" height="22" rx="3" {...S({ strokeWidth: 2 })} />
    <path d="M50 66v8h20v-8" {...S({ strokeWidth: 2 })} />
    <circle cx="92" cy="48" r="2.6" fill="currentColor" stroke="none" />
  </svg>
)

export const ArtScanner = ({ size = 120 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden>
    <rect x="18" y="34" width="84" height="38" rx="7" {...S({})} />
    <path d="M34 34V20h30" {...S({})} />
    <path d="M30 52h48" {...S({ strokeWidth: 2 })} stroke="var(--c-cyan)" />
    <circle cx="90" cy="52" r="3" fill="currentColor" stroke="none" />
  </svg>
)

export const ArtToner = ({ size = 120 }) => (
  <svg width={size * 0.6} height={size * 0.72} viewBox="0 0 70 86" aria-hidden>
    <rect x="8" y="18" width="54" height="48" rx="10" {...S({})} />
    <circle cx="52" cy="30" r="4" fill="currentColor" stroke="none" />
    <path d="M18 44c8-8 16 8 26 0s10 6 14 2" {...S({ strokeWidth: 2 })} stroke="var(--c-black)" />
  </svg>
)

export const ART_MAP = {
  'ink-tank': ArtInkTank,
  'cartridge': ArtLaser,
  photo: ArtPhoto,
  'ink-toner': ArtInkBottle,
  'ink-bottle': ArtInkBottle,
  'ink-cartridge': ArtInkBottle,
  'laser-mono': ArtLaser,
  'laser-colour': ArtLaser,
  maxify: ArtInkTank,
  plotter: ArtPlotter,
  photocopier: ArtCopier,
  scanner: ArtScanner,
  'print-head': ArtInkBottle,
  maintenance: ArtInkBottle,
  paper: ArtPhoto,
  'plotter-ink': ArtToner,
  toner: ArtToner,
}

export function ProductArt({ category, subcategory, size, color, className }) {
  const key =
    (subcategory && ART_MAP[subcategory]) !== undefined ? subcategory : category
  const Art = ART_MAP[key] || ART_MAP[category] || ArtLaser
  return <Art size={size} color={color} className={className} />
}
