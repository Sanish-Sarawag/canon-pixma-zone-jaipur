// ============================================================================
// SITE CONFIG — Canon PIXMA Zone Jaipur
// ----------------------------------------------------------------------------
// Anything marked  // PENDING CLIENT  must be confirmed with the client
// before launch (see brief section 2). No unverified claim goes live.
// ============================================================================

export const WHATSAPP_NUMBER = '917877061151'
export const WHATSAPP_DISPLAY = '78770 61151'
export const MRP_CHECKED_NOTE = '29 December 2026'

export const SITE = {
  name: 'Canon PIXMA Zone Jaipur',
  // Official Canon logo extracted from the user-provided image
  logoUrl: '/images/canon-logo.png',
  // PENDING CLIENT: flip to true ONLY after written proof of Canon India
  // authorised dealer status (brief §2). Until then copy stays neutral so the
  // site never misleadingly implies official Canon authorisation.
  authorisedConfirmed: false,
  // PENDING CLIENT: “Rajasthan’s Best” needs a supporting fact (award / rating /
  // sales rank). Flip taglineConfirmed to true ONLY when the client confirms
  // it in writing; until then every surface shows the safe taglineFallback.
  tagline: "Rajasthan's Best Printer Solution Provider",
  taglineFallback: "Rajasthan's Trusted Printer Solution Provider",
  taglineConfirmed: false,
  address: 'T-74, Raisar Plaza, Indira Bazar, Jaipur, Rajasthan',
  // PENDING CLIENT: shop timings
  hours: 'Mon–Sat, 10:00–19:00 · Sun, 11:00–13:00',
  // PENDING CLIENT: email
  email: 'hello@canonpixma-jaipur.in',
  mapUrl: 'https://maps.google.com/?q=Raisar+Plaza,+Indira+Bazar,+Jaipur',
  directionsUrl: 'https://maps.google.com/maps?q=T-74+Raisar+Plaza,+Indira+Bazar,+Jaipur',
  mapsEmbed: 'https://maps.google.com/maps?q=Raisar%20Plaza%2C%20Indira%20Bazar%2C%20Jaipur&output=embed',
  whatsappDisplay: WHATSAPP_DISPLAY,
  mrpCheckedNote: MRP_CHECKED_NOTE,
}

// The tagline to show: the "Rajasthan's Best" claim only when the client has
// confirmed it in writing (SITE.taglineConfirmed); otherwise the safe
// "Trusted" fallback. Use this everywhere the tagline renders.
export const activeTagline = () => (SITE.taglineConfirmed ? SITE.tagline : SITE.taglineFallback)

// PENDING CLIENT — trust strip. Only client-confirmed facts may stay live.
export const TRUST_POINTS = [
  {
    title: SITE.authorisedConfirmed ? 'Authorised Canon PIXMA Zone' : 'Jaipur Canon Specialist',
    text: SITE.authorisedConfirmed
      ? 'Every machine is sourced through Canon India’s authorised dealer network.'
      : 'Dedicated store in Indira Bazar for Canon printers, inks, plotters and photocopiers.',
  },
  { title: '100% genuine Canon', text: 'Printers, inks and toners are genuine Canon products, sealed at source.' },
  { title: 'Canon India warranty', text: 'Every new machine carries standard Canon India warranty coverage.' },
  { title: 'In-house service', text: 'Installation, repair and AMC handled at the shop, in Jaipur.' },
]

export const SERVICES = [
  {
    id: 'installation',
    name: 'Installation & setup',
    text: 'We install the printer at your home or office, set it up on Wi-Fi, and show you how to print from your phone. No jargon, no mess.',
    cta: 'Book on WhatsApp',
    msg: 'Hi, I want to book installation and setup for my printer.',
  },
  {
    id: 'repair',
    name: 'Repair & service',
    text: 'Clogged heads, paper jams, scan problems — diagnosed and fixed on the same day in most cases, using genuine Canon parts.',
    cta: 'Book on WhatsApp',
    msg: 'Hi, I need help with my printer. Model: ',
  },
  {
    id: 'amc',
    name: 'Annual maintenance (AMC)',
    text: 'For offices: scheduled servicing, priority response and a fixed plan, so a slow Tuesday never turns into a lost week.',
    cta: 'Book on WhatsApp',
    msg: 'Hi, I would like to know about your AMC plans for office printers.',
  },
  {
    id: 'delivery',
    name: 'Delivery in Jaipur',
    text: 'Same-day delivery across Jaipur for in-stock machines. Other cities on request — ask us on WhatsApp.',
    cta: 'Book on WhatsApp',
    msg: 'Hi, I want to know delivery options and charges.',
  },
]

// PENDING CLIENT — draft FAQ answers. The client gives the final answers.
export const FAQS = [
  {
    q: 'Are these products genuine Canon?',
    a: SITE.authorisedConfirmed
      ? 'Yes. Every printer, ink bottle and toner we sell is a genuine Canon product, sourced through the authorised dealer channel and covered by the full Canon India warranty.'
      : 'Yes. We deal in genuine, sealed Canon printers, ink bottles and toners covered by standard Canon India warranty terms.',
  },
  {
    q: 'What warranty do I get?',
    a: 'All machines carry the standard Canon India warranty. For details of your specific model, ask us on WhatsApp and we will share the exact cover.',
  },
  {
    q: 'Do you deliver outside Jaipur?',
    a: 'We deliver across Jaipur the same day for in-stock items. For other cities, we can arrange courier delivery — ask us on WhatsApp for options and charges.',
  },
  {
    q: 'Will I get a GST bill?',
    a: 'Yes, every purchase includes a proper GST bill. Share your billing details on WhatsApp at the time of order.',
  },
  {
    q: 'Can I exchange my old printer?',
    a: 'Yes, we accept old printers as an exchange against new Canon machines. Message us the model and condition, and we will tell you the value.',
  },
]

export const CATEGORY_TILES = [
  { key: 'ink-tank', title: 'Ink Tank', sub: 'Big tanks, tiny cost per page', to: '/printers?type=ink-tank', art: 'ink-tank' },
  { key: 'laser', title: 'Laser', sub: 'Sharp, fast, office-proof', to: '/printers?type=laser', art: 'laser-mono' },
  { key: 'photo', title: 'Photo', sub: 'Studio quality at home', to: '/printers?type=photo', art: 'photo' },
  { key: 'ink-toner', title: 'Ink & Toner', sub: 'Genuine, at MRP', to: '/ink-toner', art: 'ink-bottle' },
  { key: 'plotters', title: 'Plotters', sub: 'Large format, up to A0', to: '/plotters', art: 'plotter' },
  { key: 'photocopiers', title: 'Photocopiers', sub: 'Office and department MFPs', to: '/photocopiers', art: 'photocopier' },
]
