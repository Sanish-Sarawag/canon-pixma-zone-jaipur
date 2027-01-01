// ============================================================================
// PRODUCT DATA — Canon PIXMA Zone Jaipur
// ----------------------------------------------------------------------------
// This file is the single source of truth for every product on the site.
//
//  • npm run export-sheet  → writes products.csv (the client's product sheet)
//  • npm run import-sheet  → copies products.csv back into this structure
//
// Rules from the brief:
//  • mrp is a plain number (₹, inclusive of all taxes). If mrp is null the
//    site shows the "Get price on WhatsApp" button instead of a price.
//  • bestSeller: chosen by the client — flags below are a starting set.
//  • show: set false to hide a product without deleting it.
//  • stock: 'in' | 'on-request'
//  • MRPs checked on Canon India 29 Dec 2026 (see mrpChecked).
// ============================================================================

import { MRP_CHECKED_NOTE } from '../lib/site.js'

export const MRP_CHECKED = MRP_CHECKED_NOTE

const C = (o = {}) => ({
  id: '',
  kind: 'machine',
  name: '',
  model: '',
  category: '',
  type: '',
  short: '',
  features: [],
  specs: {},
  mrp: null,
  mrpChecked: MRP_CHECKED,
  images: [],
  show: true,
  stock: 'in',
  bestSeller: false,
  canonPage: '',
  ...o,
})

const K = (o = {}) => ({
  id: '',
  kind: 'consumable',
  name: '',
  model: '',
  category: 'consumable',
  subcategory: 'ink',
  color: '',
  yield: '',
  short: '',
  mrp: null,
  mrpChecked: MRP_CHECKED,
  fits: [],
  show: true,
  stock: 'in',
  ...o,
})

// ----------------------------------------------------------------------------
// 8.1  PIXMA ink tank printers
// ----------------------------------------------------------------------------
const inkTank = [
  C({ id: 'g1730', name: 'Canon PIXMA G1730', model: 'G1730', category: 'ink-tank', type: 'Print', short: 'Everyday ink tank printer for home documents.', mrp: 10325, features: ['Ink tank system', 'Low cost per page', 'Print'] }),
  C({ id: 'g1010', name: 'Canon PIXMA G1010', model: 'G1010', category: 'ink-tank', type: 'Print', short: 'Simple ink tank printer, built for plain printing.', mrp: 11495, features: ['Ink tank system', 'Low cost per page', 'Print'] }),
  C({ id: 'g2730', name: 'Canon PIXMA G2730', model: 'G2730', category: 'ink-tank', type: 'Print, scan, copy', short: 'Print, scan and copy without a PC.', mrp: 13365, features: ['Ink tank system', 'Scan and copy', 'Low cost per page'] }),
  C({ id: 'g2010', name: 'Canon PIXMA G2010', model: 'G2010', category: 'ink-tank', type: 'Print, scan, copy', short: 'The home all-in-one that keeps ink costs tiny.', mrp: 14095, bestSeller: true, features: ['Ink tank system', 'Print, scan and copy', 'Low cost per page'] }),
  C({ id: 'g2012', name: 'Canon PIXMA G2012', model: 'G2012', category: 'ink-tank', type: 'Print, scan, copy', short: 'Reliable home all-in-one with ink tanks.', mrp: 15275, features: ['Ink tank system', 'Print, scan and copy', 'Low cost per page'] }),
  C({ id: 'g2770', name: 'Canon PIXMA G2770', model: 'G2770', category: 'ink-tank', type: 'Print, scan, copy', short: 'Small home office, big ink capacity.', mrp: 15840, features: ['Ink tank system', 'Print, scan and copy', 'Compact'] }),
  C({ id: 'g3730', name: 'Canon PIXMA G3730', model: 'G3730', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'Print from your phone over Wi-Fi.', mrp: 16295, bestSeller: true, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing', 'Low cost per page'], images: ['/images/g3-megatank.jpg'] }),
  C({ id: 'gm2070', name: 'Canon PIXMA GM2070', model: 'GM2070', category: 'ink-tank', type: 'Black print, Wi-Fi', short: 'Wi-Fi black printing for homework and notes.', mrp: 16895, features: ['Ink tank system', 'Wi-Fi printing', 'Black text only'] }),
  C({ id: 'g3010', name: 'Canon PIXMA G3010', model: 'G3010', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'Step-up all-in-one with Wi-Fi for home.', mrp: 17595, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing'] }),
  C({ id: 'g3000', name: 'Canon PIXMA G3000', model: 'G3000', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'Home all-in-one with Wi-Fi and ink tanks.', mrp: 18295, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing'] }),
  C({ id: 'g3012', name: 'Canon PIXMA G3012', model: 'G3012', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'Quiet, Wi-Fi home all-in-one with ink tanks.', mrp: 18775, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing'], images: ['/images/pixma-g3012.jpg'] }),
  C({ id: 'g3x30', name: 'Canon PIXMA G3X30', model: 'G3X30', category: 'ink-tank', type: 'Print', short: 'Everyday G-series ink tank printer.', mrp: null, stock: 'on-request', features: ['Ink tank system', 'Low cost per page', 'Print'], images: ['/images/g3x30.jpg'] }),
  C({ id: 'g3770', name: 'Canon PIXMA G3770', model: 'G3770', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'More pages per tank for busy families.', mrp: 20270, bestSeller: true, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing', 'High page yield'] }),
  C({ id: 'gm4070', name: 'Canon PIXMA GM4070', model: 'GM4070', category: 'ink-tank', type: 'Black print, scan, copy, Wi-Fi', short: 'Wi-Fi scan-and-copy with black ink tanks.', mrp: 20995, features: ['Ink tank system', 'Wi-Fi and mobile printing', 'Scan and copy'] }),
  C({ id: 'g570', name: 'Canon PIXMA G570', model: 'G570', category: 'ink-tank', type: 'Photo print, Wi-Fi', short: 'Ink tank printer made for photos.', mrp: 21795, features: ['Photo quality printing', 'Ink tank system', 'Wi-Fi and mobile printing'] }),
  C({ id: 'g3780', name: 'Canon PIXMA G3780', model: 'G3780', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'Wi-Fi all-in-one with the largest G-series tanks.', mrp: 21995, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing'] }),
  C({ id: 'g670', name: 'Canon PIXMA G670', model: 'G670', category: 'ink-tank', type: 'Photo print, scan, copy, Wi-Fi', short: 'Borderless photo printing with ink tanks.', mrp: 27195, bestSeller: true, features: ['Photo quality printing', 'Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing'] }),
  C({ id: 'g4780', name: 'Canon PIXMA G4780', model: 'G4780', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi, document feeder', short: 'Ink tank all-in-one with an automatic document feeder.', mrp: 29495, bestSeller: true, features: ['Ink tank system', 'Automatic document feeder', 'Wi-Fi and mobile printing', 'Print, scan and copy'] }),
  C({ id: 'g6070', name: 'Canon PIXMA G6070', model: 'G6070', category: 'ink-tank', type: 'Print, scan, copy, Wi-Fi', short: 'The premium G-series for photo and home office.', mrp: 29495, bestSeller: true, features: ['Photo quality printing', 'Ink tank system', 'Print, scan and copy', 'Wi-Fi and mobile printing'] }),
]

// ----------------------------------------------------------------------------
// 8.2  PIXMA cartridge, photo and A3 printers
// ----------------------------------------------------------------------------
const cartridge = [
  C({ id: 'ts207', name: 'Canon PIXMA TS207', model: 'TS207', category: 'cartridge', type: 'Print', short: 'Tiny, cheap cartridge printer for light use.', mrp: 2695, features: ['Very compact', 'Low running cost', 'Print'] }),
  C({ id: 'ts307a', name: 'Canon PIXMA TS307a', model: 'TS307a', category: 'cartridge', type: 'Print, Wi-Fi', short: 'Print from anywhere with Wi-Fi.', mrp: 3595, features: ['Wi-Fi printing', 'Very compact', 'Print'], images: ['/images/pixma-ts307a.png'] }),
  C({ id: 'mg2570s', name: 'Canon PIXMA MG2570S', model: 'MG2570S', category: 'cartridge', type: 'Print, scan, copy', short: 'Compact all-in-one for the desk.', mrp: 3895, features: ['Print, scan and copy', 'Very compact', 'Low running cost'] }),
  C({ id: 'mg2577s', name: 'Canon PIXMA MG2577S', model: 'MG2577S', category: 'cartridge', type: 'Print, scan, copy', short: 'Compact all-in-one, slightly faster prints.', mrp: 3895, features: ['Print, scan and copy', 'Very compact', 'Low running cost'], images: ['/images/pixma-mg2577s.png'] }),
  C({ id: 'mg3070s', name: 'Canon PIXMA MG3070S', model: 'MG3070S', category: 'cartridge', type: 'Print, scan, copy, Wi-Fi', short: 'All-in-one with Wi-Fi for small spaces.', mrp: 5995, features: ['Wi-Fi printing', 'Print, scan and copy', 'Very compact'] }),
  C({ id: 'e470', name: 'Canon PIXMA E470', model: 'E470', category: 'cartridge', type: 'Print, scan, copy, Wi-Fi', short: 'Smart Wi-Fi all-in-one with auto document feeder.', mrp: 6495, features: ['Wi-Fi and mobile printing', 'Automatic document feeder', 'Print, scan and copy'] }),
  C({ id: 'e3370', name: 'Canon PIXMA E3370', model: 'E3370', category: 'cartridge', type: 'Print, scan, copy, Wi-Fi', short: 'Wi-Fi all-in-one that prints straight from a phone.', mrp: 6995, features: ['Wi-Fi and mobile printing', 'Print, scan and copy', 'Compact'] }),
  C({ id: 'e4570', name: 'Canon PIXMA E4570', model: 'E4570', category: 'cartridge', type: 'Print, scan, copy, fax, Wi-Fi', short: 'All-in-one with fax for home and small office.', mrp: 10495, features: ['Built-in fax', 'Wi-Fi and mobile printing', 'Print, scan and copy'], images: ['/images/pixma-e4570.png'] }),
]

const photoA3 = [
  C({ id: 'ix6770', name: 'Canon PIXMA iX6770', model: 'iX6770', category: 'photo', type: 'A3 office print', short: 'A3 office printing on one tray.', mrp: 21995, features: ['Prints up to A3', 'High quality', 'Office ready'] }),
  C({ id: 'ix6870', name: 'Canon PIXMA iX6870', model: 'iX6870', category: 'photo', type: 'A3 office print, Wi-Fi', short: 'Wi-Fi A3 printer for the office.', mrp: 23285, features: ['Prints up to A3', 'Wi-Fi printing', 'High quality'] }),
  C({ id: 'ip8770', name: 'Canon PIXMA iP8770', model: 'iP8770', category: 'photo', type: 'A3 photo print', short: 'A3 photo printing with six inks.', mrp: 28650, features: ['Prints up to A3', 'Photo lab quality', 'Six ink system'] }),
  C({ id: 'tr160', name: 'Canon PIXMA TR160', model: 'TR160', category: 'photo', type: 'Portable print', short: 'Pocket photo printer that prints with no ink or paper.', mrp: 41095, features: ['Pocket size', 'ZINK printing', 'Instant photos'] }),
  C({ id: 'pro200', name: 'Canon PIXMA PRO-200', model: 'PRO-200', category: 'photo', type: 'A3 professional photo print', short: 'The studio photo printer pros trust.', mrp: 45700, bestSeller: true, features: ['Eight colour system', 'Prints up to A3', 'Professional photo quality', 'Wi-Fi printing'] }),
  C({ id: 'cp1500', name: 'Canon SELPHY CP1500', model: 'CP1500', category: 'photo', type: 'Compact photo print', short: 'Pocket printer for same-day photos.', mrp: 11995, features: ['Pocket size', 'Same-day prints', 'Uses RP-108 packs'], images: ['/images/selphy-cp1500.png'] }),
  C({ id: 'qx20', name: 'Canon SELPHY QX20', model: 'QX20', category: 'photo', type: 'Compact photo print', short: 'Pocket photo printer with built-in camera.', mrp: null, features: ['Pocket size', 'Same-day prints', 'Built-in camera'], images: ['/images/selphy-qx20.png'] }),
]

// ----------------------------------------------------------------------------
// 8.3  MAXIFY business ink printers
// ----------------------------------------------------------------------------
const maxify = [
  C({ id: 'ib4170', name: 'Canon MAXIFY iB4170', model: 'iB4170', category: 'maxify', type: 'Cartridge, print', short: 'Fast monochrome printing for busy desks.', mrp: 13695, features: ['High speed', 'High volume', 'Black printing'] }),
  C({ id: 'mb5170', name: 'Canon MAXIFY MB5170', model: 'MB5170', category: 'maxify', type: 'Cartridge, multifunction', short: 'Cartridge all-in-one for small teams.', mrp: 21795, features: ['Print, scan and copy', 'Wi-Fi printing', 'High volume'] }),
  C({ id: 'gx1070', name: 'Canon MAXIFY GX1070', model: 'GX1070', category: 'maxify', type: 'Ink tank, multifunction', short: 'Ink tank workhorse for the office.', mrp: 29340, features: ['Ink tank system', 'Print, scan and copy', 'Low cost per page'] }),
  C({ id: 'mb5470', name: 'Canon MAXIFY MB5470', model: 'MB5470', category: 'maxify', type: 'Cartridge, multifunction', short: 'Faster cartridge all-in-one with document feeder.', mrp: 29995, features: ['Automatic document feeder', 'Wi-Fi printing', 'High speed'], images: ['/images/maxify-mb5470.png'] }),
  C({ id: 'gx2070', name: 'Canon MAXIFY GX2070', model: 'GX2070', category: 'maxify', type: 'Ink tank, multifunction', short: 'Ink tank all-in-one that keeps running costs down.', mrp: 33275, bestSeller: true, features: ['Ink tank system', 'Print, scan and copy', 'Low cost per page'] }),
  C({ id: 'gx4070', name: 'Canon MAXIFY GX4070', model: 'GX4070', category: 'maxify', type: 'Ink tank, multifunction', short: 'Fast ink tank printer for the office.', mrp: 37995, features: ['Ink tank system', 'High speed', 'Wi-Fi printing'] }),
  C({ id: 'gx5170', name: 'Canon MAXIFY GX5170', model: 'GX5170', category: 'maxify', type: 'Ink tank, print', short: 'Colour ink tank printing at office speed.', mrp: 39020, features: ['Ink tank system', 'Colour printing', 'High speed'], images: ['/images/maxify-gx5170.png'] }),
  C({ id: 'gx5570', name: 'Canon MAXIFY GX5570', model: 'GX5570', category: 'maxify', type: 'Ink tank, print', short: 'High speed colour ink tank printer.', mrp: 39890, features: ['Ink tank system', 'High speed', 'Colour printing'], images: ['/images/maxify-gx5570.jpg'] }),
  C({ id: 'gx6170', name: 'Canon MAXIFY GX6170', model: 'GX6170', category: 'maxify', type: 'Ink tank, multifunction', short: 'Office all-in-one with ink tanks.', mrp: 44376, features: ['Ink tank system', 'Print, scan and copy', 'Wi-Fi and document feeder'] }),
  C({ id: 'gx7170', name: 'Canon MAXIFY GX7170', model: 'GX7170', category: 'maxify', type: 'Ink tank, multifunction', short: 'The top MAXIFY for heavy office work.', mrp: 58614, bestSeller: true, features: ['Ink tank system', 'High speed', 'Automatic document feeder', 'Wi-Fi printing'], images: ['/images/maxify-gx7170.png'] }),
]

// ----------------------------------------------------------------------------
// 8.4  imageCLASS laser printers, black and white
// ----------------------------------------------------------------------------
const laserMono = [
  C({ id: 'lbp6030b', name: 'Canon LBP6030B', model: 'LBP6030B', category: 'laser-mono', type: 'Print', short: 'Entry laser printer, wired.', mrp: 14295, features: ['Laser sharp', 'High speed', 'Low running cost'] }),
  C({ id: 'lbp6030w', name: 'Canon LBP6030w', model: 'LBP6030w', category: 'laser-mono', type: 'Print', short: 'Entry laser printer with Wi-Fi.', mrp: 15745, features: ['Laser sharp', 'Wi-Fi printing', 'Low running cost'] }),
  C({ id: 'mf3010', name: 'Canon MF3010', model: 'MF3010', category: 'laser-mono', type: 'Multifunction', short: 'Laser all-in-one for small offices.', mrp: 21955, features: ['Print, scan and copy', 'Laser sharp', 'Low running cost'], images: ['/images/mf3010.png'] }),
  C({ id: 'lbp122dw', name: 'Canon LBP122dw', model: 'LBP122dw', category: 'laser-mono', type: 'Print', short: 'Compact dual Wi-Fi laser printer.', mrp: 22495, features: ['Compact', 'Dual band Wi-Fi', 'Laser sharp'] }),
  C({ id: 'lbp122dw2', name: 'Canon LBP122dw II', model: 'LBP122dw II', category: 'laser-mono', type: 'Print', short: 'Newer compact dual Wi-Fi laser printer.', mrp: 22495, features: ['Compact', 'Dual band Wi-Fi', 'Laser sharp'], images: ['/images/lbp122dw-ii.png'] }),
  C({ id: 'lbp171dn', name: 'Canon LBP171dn', model: 'LBP171dn', category: 'laser-mono', type: 'Print', short: 'Fast laser printer for the desk.', mrp: 24955, features: ['Laser sharp', 'High speed', 'Wired network'] }),
  C({ id: 'lbp172dw', name: 'Canon LBP172dw', model: 'LBP172dw', category: 'laser-mono', type: 'Print', short: 'Fast laser printer with dual Wi-Fi.', mrp: 26695, features: ['Laser sharp', 'High speed', 'Dual band Wi-Fi'] }),
  C({ id: 'mf271dn', name: 'Canon MF271dn', model: 'MF271dn', category: 'laser-mono', type: 'Multifunction', short: 'Laser all-in-one for growing teams.', mrp: 28775, features: ['Print, scan and copy', 'High speed', 'Wired network'] }),
  C({ id: 'mf272dw', name: 'Canon MF272dw', model: 'MF272dw', category: 'laser-mono', type: 'Multifunction', short: 'Laser all-in-one with dual Wi-Fi.', mrp: 32825, features: ['Print, scan and copy', 'Dual band Wi-Fi', 'High speed'] }),
  C({ id: 'mf274dn', name: 'Canon MF274dn', model: 'MF274dn', category: 'laser-mono', type: 'Multifunction', short: 'Laser all-in-one with document feeder.', mrp: 33135, features: ['Automatic document feeder', 'Print, scan and copy', 'High speed'] }),
  C({ id: 'mf284dw', name: 'Canon MF284dw', model: 'MF284dw', category: 'laser-mono', type: 'Multifunction', short: 'Dual Wi-Fi laser all-in-one.', mrp: 36665, features: ['Print, scan and copy', 'Dual band Wi-Fi', 'High speed'] }),
  C({ id: 'mf275dw', name: 'Canon MF275dw', model: 'MF275dw', category: 'laser-mono', type: 'Multifunction', short: 'Faster dual Wi-Fi laser all-in-one.', mrp: 37090, features: ['Print, scan and copy', 'Dual band Wi-Fi', 'High speed'] }),
  C({ id: 'mf286dn', name: 'Canon MF286dn', model: 'MF286dn', category: 'laser-mono', type: 'Multifunction', short: 'Heavy duty laser all-in-one.', mrp: 37645, features: ['Print, scan and copy', 'High volume', 'High speed'] }),
  C({ id: 'mf289dw', name: 'Canon MF289dw', model: 'MF289dw', category: 'laser-mono', type: 'Multifunction', short: 'The office favourite: fast, dual Wi-Fi, feeder.', mrp: 42995, bestSeller: true, features: ['Automatic document feeder', 'Dual band Wi-Fi', 'High speed', 'High volume'] }),
  C({ id: 'lbp246dw2', name: 'Canon LBP246dw II', model: 'LBP246dw II', category: 'laser-mono', type: 'Print', short: 'Fast laser printer with large tray.', mrp: 48965, features: ['Laser sharp', 'High speed', 'Large paper tray'] }),
  C({ id: 'mf465dw2', name: 'Canon MF465dw II', model: 'MF465dw II', category: 'laser-mono', type: 'Multifunction', short: 'Advanced laser all-in-one for busy teams.', mrp: 49395, features: ['Print, scan and copy', 'Dual band Wi-Fi', 'Large paper tray'] }),
  C({ id: 'lbp248x', name: 'Canon LBP248x II', model: 'LBP248x II', category: 'laser-mono', type: 'Print', short: 'Workgroup laser speed in a compact frame.', mrp: 65995, features: ['Laser sharp', 'Workgroup speed', 'Low running cost'] }),
  C({ id: 'mf469x', name: 'Canon MF469x II', model: 'MF469x II', category: 'laser-mono', type: 'Multifunction', short: 'High volume laser all-in-one.', mrp: 96635, features: ['Print, scan and copy', 'Workgroup speed', 'High volume'] }),
  C({ id: 'lbp456w', name: 'Canon LBP456w', model: 'LBP456w', category: 'laser-mono', type: 'Print, A3', short: 'A3 laser printing for drawing sheets.', mrp: 105720, features: ['Prints up to A3', 'Laser sharp', 'High speed'] }),
  C({ id: 'lbp335x', name: 'Canon LBP335x', model: 'LBP335x', category: 'laser-mono', type: 'Print', short: 'Fast workgroup laser printer.', mrp: 122795, features: ['Laser sharp', 'Workgroup speed', 'High volume'], images: ['/images/lbp335x.png'] }),
  C({ id: 'mf543x', name: 'Canon MF543x', model: 'MF543x', category: 'laser-mono', type: 'Multifunction', short: 'Workgroup laser all-in-one.', mrp: 137095, features: ['Print, scan and copy', 'Workgroup speed', 'High volume'] }),
  C({ id: 'mf563x', name: 'Canon MF563x', model: 'MF563x', category: 'laser-mono', type: 'Multifunction', short: 'The department workhorse.', mrp: 168095, features: ['Print, scan and copy', 'Workgroup speed', 'High volume', 'Large paper tray'], images: ['/images/mf563x.png'] }),
  C({ id: 'lbp361dw', name: 'Canon LBP361dw', model: 'LBP361dw', category: 'laser-mono', type: 'Print', short: 'High speed dual Wi-Fi laser printer.', mrp: 172495, features: ['Laser sharp', 'High speed', 'Dual band Wi-Fi'] }),
  C({ id: 'lbp468x', name: 'Canon LBP468x', model: 'LBP468x', category: 'laser-mono', type: 'Print', short: 'Top of the range monochrome laser speed.', mrp: 218695, features: ['Laser sharp', 'Workgroup speed', 'High volume'] }),
]

// ----------------------------------------------------------------------------
// 8.5  imageCLASS laser printers, colour
// ----------------------------------------------------------------------------
const laserColour = [
  C({ id: 'lbp647cdw', name: 'Canon LBP647cdw', model: 'LBP647cdw', category: 'laser-colour', type: 'Print', short: 'Colour laser printing at office pace.', mrp: 50569, features: ['Colour laser', 'High speed', 'Wi-Fi printing'] }),
  C({ id: 'lbp646cdw', name: 'Canon LBP646cdw', model: 'LBP646cdw', category: 'laser-colour', type: 'Print', short: 'Colour laser printer with dual Wi-Fi.', mrp: 51355, features: ['Colour laser', 'Dual band Wi-Fi', 'High speed'] }),
  C({ id: 'mf662cdw', name: 'Canon MF662cdw', model: 'MF662cdw', category: 'laser-colour', type: 'Multifunction', short: 'Colour laser all-in-one for the office.', mrp: 59050, features: ['Colour laser', 'Print, scan and copy', 'Wi-Fi printing'], images: ['/images/mf662cdw.png'] }),
  C({ id: 'mf664cdw', name: 'Canon MF664cdw', model: 'MF664cdw', category: 'laser-colour', type: 'Multifunction', short: 'Faster colour laser all-in-one.', mrp: 63115, features: ['Colour laser', 'Print, scan and copy', 'High speed'], images: ['/images/mf667cx-mf664cdw.png'] }),
  C({ id: 'mf667cx', name: 'Canon MF667cx', model: 'MF667cx', category: 'laser-colour', type: 'Multifunction', short: 'High volume colour laser all-in-one.', mrp: 69975, features: ['Colour laser', 'High volume', 'Large paper tray'], images: ['/images/mf667cx-mf664cdw.png'] }),
  C({ id: 'mf752cdw', name: 'Canon MF752Cdw', model: 'MF752Cdw', category: 'laser-colour', type: 'Multifunction', short: 'Big colour laser for the department.', mrp: 90535, features: ['Colour laser', 'High volume', 'Automatic document feeder'] }),
  C({ id: 'lbp673cdw2', name: 'Canon LBP673Cdw II', model: 'LBP673Cdw II', category: 'laser-colour', type: 'Print', short: 'Fast colour laser printer, newer generation.', mrp: 98730, features: ['Colour laser', 'High speed', 'Dual band Wi-Fi'], images: ['/images/lbp673cdw2.png'] }),
  C({ id: 'mf752cdw2', name: 'Canon MF752Cdw II', model: 'MF752Cdw II', category: 'laser-colour', type: 'Multifunction', short: 'Fast colour laser all-in-one, newer generation.', mrp: 101835, features: ['Colour laser', 'High volume', 'Automatic document feeder'] }),
  C({ id: 'mf756cx2', name: 'Canon MF756Cx II', model: 'MF756Cx II', category: 'laser-colour', type: 'Multifunction', short: 'Top colour laser for high volume work.', mrp: 104195, features: ['Colour laser', 'High volume', 'Large paper tray'] }),
  C({ id: 'lbp674cx2', name: 'Canon LBP674Cx II', model: 'LBP674Cx II', category: 'laser-colour', type: 'Print', short: 'High speed colour laser, newer generation.', mrp: 112070, features: ['Colour laser', 'High speed', 'High volume'], images: ['/images/lbp674cx2.png'] }),
  C({ id: 'lbp732cx', name: 'Canon LBP732Cx', model: 'LBP732Cx', category: 'laser-colour', type: 'Print', short: 'The speed king of colour laser.', mrp: 139990, features: ['Colour laser', 'Workgroup speed', 'High volume'] }),
  C({ id: 'lbp811cx', name: 'Canon LBP811Cx', model: 'LBP811Cx', category: 'laser-colour', type: 'Print', short: 'Maximum colour laser output.', mrp: 300720, features: ['Colour laser', 'Maximum speed', 'High volume'] }),
]

// ----------------------------------------------------------------------------
// 8.12  Scanners (two with MRP, rest need client prices)
// ----------------------------------------------------------------------------
const scanners = [
  C({ id: 'lide300', name: 'Canon LiDE 300', model: 'LiDE 300', category: 'scanner', type: 'Flatbed', short: 'Basic flatbed scanner for documents and photos.', mrp: 5295, features: ['Flatbed scan', 'Compact', 'USB connection'] }),
  C({ id: 'lide400', name: 'Canon LiDE 400', model: 'LiDE 400', category: 'scanner', type: 'Flatbed', short: 'Faster flatbed scanner with auto button.', mrp: 6795, features: ['Flatbed scan', 'One touch scan', 'Compact'] }),
  // Client prices pending — section 8.12
  C({ id: 'drc225ii', name: 'Canon DR-C225 II', model: 'DR-C225 II', category: 'scanner', type: 'Document', short: 'Compact document scanner.', mrp: null, features: ['Document scan', 'Compact', 'High speed'] }),
  C({ id: 'drc240', name: 'Canon DR-C240', model: 'DR-C240', category: 'scanner', type: 'Document', short: 'Faster compact document scanner.', mrp: null, features: ['Document scan', 'Compact', 'High speed'] }),
  C({ id: 'drc340c350', name: 'Canon DR-C340 / C350', model: 'DR-C340/C350', category: 'scanner', type: 'Document', short: 'Compact document scanner range.', mrp: null, features: ['Document scan', 'Compact', 'High speed'], images: ['/images/dr-c340-c350.png'] }),
  C({ id: 'drf120', name: 'Canon DR-F120', model: 'DR-F120', category: 'scanner', type: 'Document', short: 'Desktop document scanner with feeder.', mrp: null, features: ['Document scan', 'Auto document feeder', 'High speed'] }),
  C({ id: 'drs250n', name: 'Canon DR-S250N', model: 'DR-S250N', category: 'scanner', type: 'Document', short: 'Small office document scanner.', mrp: null, features: ['Document scan', 'High speed', 'Network ready'] }),
  C({ id: 'drs350nw', name: 'Canon DR-S350NW', model: 'DR-S350NW', category: 'scanner', type: 'Document', short: 'Small office document scanner with Wi-Fi.', mrp: null, features: ['Document scan', 'Wi-Fi scanning', 'High speed'] }),
  C({ id: 'drm160ii', name: 'Canon DR-M160II', model: 'DR-M160II', category: 'scanner', type: 'Document', short: 'Mobile document scanner, prints too.', mrp: null, features: ['Document scan', 'Prints and scans', 'Compact'] }),
  C({ id: 'drm1060ii', name: 'Canon DR-M1060II', model: 'DR-M1060II', category: 'scanner', type: 'Document', short: 'Mobile document scanner with colour print.', mrp: null, features: ['Document scan', 'Colour print', 'Compact'] }),
  C({ id: 'drg2090', name: 'Canon DR-G2090 / 2110 / 2140', model: 'DR-G2090/2110/2140', category: 'scanner', type: 'Document', short: 'The i-SENSI scanning series.', mrp: null, features: ['Document scan', 'High speed', 'Network ready'] }),
  C({ id: 'p208ii', name: 'Canon P-208II', model: 'P-208II', category: 'scanner', type: 'Document', short: 'Portable scan & print unit.', mrp: null, features: ['Document scan', 'Prints and scans', 'Compact'] }),
  C({ id: 'p215ii', name: 'Canon P-215II', model: 'P-215II', category: 'scanner', type: 'Document', short: 'Portable scan & print unit, newer.', mrp: null, features: ['Document scan', 'Prints and scans', 'Compact'] }),
  C({ id: 'scanfront400', name: 'Canon ScanFront 400', model: 'ScanFront 400', category: 'scanner', type: 'Document', short: 'High volume office scanner.', mrp: null, features: ['Document scan', 'High volume', 'Network ready'] }),
  C({ id: 'cr120', name: 'Canon CR-120 / 120UV', model: 'CR-120/120UV', category: 'scanner', type: 'Cheque', short: 'Cheque reading and scanning unit.', mrp: null, features: ['Cheque reading', 'Optical character recognition', 'Bank ready'] }),
  C({ id: 'cr190i2', name: 'Canon CR-190i II', model: 'CR-190i II', category: 'scanner', type: 'Cheque', short: 'Newer cheque scanner with higher speed.', mrp: null, features: ['Cheque reading', 'Optical character recognition', 'High speed'] }),
  C({ id: 'fbsu102', name: 'Canon Flatbed Scanner Unit 102', model: 'FBSU-102', category: 'scanner', type: 'Accessory', short: 'Flatbed scanner unit for office devices.', mrp: null, features: ['Flatbed scan', 'Adds scan to office devices', 'Compact'] }),
]

// ----------------------------------------------------------------------------
// 8.10  Plotters and large format — 30 models, no MRP (client prices pending)
// ----------------------------------------------------------------------------
const plotterSeries = [
  ['TC-21', 'TC-21M'],
  ['TM-5500', 'TM-5510', 'TM-5510M', 'TM-5600', 'TM-5610', 'TM-5610M', 'TM-5615'],
  ['TX-5220', 'TX-5320', 'TX-5320 MFP Z36', 'TX-5420', 'TX-5420 MFP Z36'],
  ['TZ-5320', 'TZ-5320 MFP Z36'],
  ['GP-520', 'GP-540', 'GP-5200', 'GP-5300', 'GP-526S', 'GP-546S', 'GP-566S'],
  ['PRO-526', 'PRO-546', 'PRO-566'],
  ['plotWAVE T30/35', 'plotWAVE T50/55', 'plotWAVE T75', 'colorWAVE T65'],
]
const plotterFamilies = [
  ['imagePROGRAF TC', 0],
  ['imagePROGRAF TM', 1],
  ['imagePROGRAF TX', 2],
  ['imagePROGRAF TZ', 3],
  ['imagePROGRAF GP', 4],
  ['imagePROGRAF PRO', 5],
  ['plotWAVE and colorWAVE', 6],
]
const plotters = []
plotterFamilies.forEach(([family, i]) => {
  plotterSeries[i].forEach((m) => {
    const isWave = /plotWAVE|colorWAVE/i.test(family)
    const name = isWave
      ? `Canon ${m}`
      : `Canon imagePROGRAF ${m}`
    plotters.push(
      C({
        id: `plot-${m.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name,
        model: m,
        family,
        category: 'plotter',
        type: 'Large format',
        short: 'Large format printing for architecture and design.',
        mrp: null,
        stock: 'on-request',
        features: ['Large format', 'Draft to output quality', 'Wi-Fi on newer models'],
        ...(m === 'TM-5500' ? { images: ['/images/imageprograf-tm-5500.webp'] } : {}),
      })
    )
  })
})

// ----------------------------------------------------------------------------
// 8.11  Photocopier machines — 13 read from Canon India, 5 more pending
// ----------------------------------------------------------------------------
const photocopiers = [
  C({ id: 'ir2425ii', name: 'Canon imageRUNNER 2425 II', model: 'imageRUNNER 2425 II', range: 'imageRUNNER', category: 'photocopier', type: 'Copier', short: 'Small office copier with fax.', mrp: null, stock: 'on-request', features: ['Copy and print', 'Built-in fax', 'Compact'], images: ['/images/imagerunner-2425ii.png'] }),
  C({ id: 'iradx-c3900', name: 'Canon imageRUNNER ADVANCE DX C3900 Series', model: 'IR ADV DX C3900', range: 'imageRUNNER ADVANCE DX', category: 'photocopier', type: 'Copier', short: 'Colour MFP for the department.', mrp: null, stock: 'on-request', features: ['Colour MFP', 'High volume', 'Network ready'] }),
  C({ id: 'ifc-c331', name: 'Canon imageFORCE C331', model: 'imageFORCE C331', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'Entry colour copier.', mrp: null, stock: 'on-request', features: ['Colour copy', 'Compact', 'Low running cost'] }),
  C({ id: 'ifc-c521', name: 'Canon imageFORCE C521', model: 'imageFORCE C521', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'Faster entry colour copier.', mrp: null, stock: 'on-request', features: ['Colour copy', 'Higher speed', 'Compact'] }),
  C({ id: 'ifc-c1333', name: 'Canon imageFORCE C1333', model: 'imageFORCE C1333', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'Small office colour copier.', mrp: null, stock: 'on-request', features: ['Colour copy', 'Compact', 'Low running cost'], images: ['/images/imageforce-c1333.png'] }),
  C({ id: 'ifc-c3026', name: 'Canon imageFORCE C3026', model: 'imageFORCE C3026', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'Workgroup colour MFP.', mrp: null, stock: 'on-request', features: ['Colour copy', 'High speed', 'Network ready'], images: ['/images/imageforce-c3026.webp'] }),
  C({ id: 'ifc-c3100', name: 'Canon imageFORCE C3100 Series', model: 'imageFORCE C3100 Series', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'Compact colour MFP range.', mrp: null, stock: 'on-request', features: ['Colour copy', 'Compact', 'Low running cost'], images: ['/images/imageforce-c3100.png'] }),
  C({ id: 'ifc-c3150', name: 'Canon imageFORCE C3150 Series', model: 'imageFORCE C3150 Series', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'Faster compact colour MFP range.', mrp: null, stock: 'on-request', features: ['Colour copy', 'Higher speed', 'Compact'], images: ['/images/imageforce-c3150.png'] }),
  C({ id: 'ifc-c5100', name: 'Canon imageFORCE C5100 Series', model: 'imageFORCE C5100 Series', range: 'imageFORCE colour', category: 'photocopier', type: 'Copier', short: 'High volume colour MFP range.', mrp: null, stock: 'on-request', features: ['Colour copy', 'High volume', 'Large paper tray'] }),
  C({ id: 'ifbw-1440', name: 'Canon imageFORCE 1440', model: 'imageFORCE 1440', range: 'imageFORCE B&W', category: 'photocopier', type: 'Copier', short: 'Fast monochrome copier.', mrp: null, stock: 'on-request', features: ['Monochrome copy', 'High speed', 'Compact'] }),
  C({ id: 'ifbw-4000', name: 'Canon imageFORCE 4000 Series', model: 'imageFORCE 4000 Series', range: 'imageFORCE B&W', category: 'photocopier', type: 'Copier', short: 'Workgroup monochrome MFP range.', mrp: null, stock: 'on-request', features: ['Monochrome copy', 'High speed', 'Network ready'], images: ['/images/imageforce-4000.webp'] }),
  C({ id: 'ifbw-4100', name: 'Canon imageFORCE 4100 Series', model: 'imageFORCE 4100 Series', range: 'imageFORCE B&W', category: 'photocopier', type: 'Copier', short: 'Faster workgroup monochrome MFP range.', mrp: null, stock: 'on-request', features: ['Monochrome copy', 'Higher speed', 'Network ready'], images: ['/images/imageforce-4100.webp'] }),
  C({ id: 'ifbw-6100', name: 'Canon imageFORCE 6100 Series', model: 'imageFORCE 6100 Series', range: 'imageFORCE B&W', category: 'photocopier', type: 'Copier', short: 'High volume monochrome MFP range.', mrp: null, stock: 'on-request', features: ['Monochrome copy', 'High volume', 'Large paper tray'] }),
]

// ----------------------------------------------------------------------------
// 8.6  Ink bottles
// ----------------------------------------------------------------------------
const inkBottles = [
  K({ id: 'gi71-bk', name: 'Canon GI-71 Black Ink', model: 'GI-71', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '6,000 pages', mrp: 795, fits: ['G3730', 'G3770', 'G4780'] }),
  K({ id: 'gi71-cmy', name: 'Canon GI-71 Colour Ink (CMY)', model: 'GI-71', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow', yield: '7,700 pages', mrp: 695, fits: ['G3730', 'G3770', 'G4780'] }),
  K({ id: 'gi71s-bk', name: 'Canon GI-71S Black Ink (small)', model: 'GI-71S', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '3,100 pages', mrp: 484, fits: ['G3730', 'G3770', 'G4780'] }),
  K({ id: 'gi71s-cmy', name: 'Canon GI-71S Colour Ink (small)', model: 'GI-71S', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow', yield: '4,400 pages', mrp: 442, fits: ['G3730', 'G3770', 'G4780'] }),
  K({ id: 'gi790-bk', name: 'Canon GI-790 Black Ink', model: 'GI-790', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '6,000 pages', mrp: 595, fits: ['G3010'] }),
  K({ id: 'gi790-cmy', name: 'Canon GI-790 Colour Ink (CMY)', model: 'GI-790', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow', yield: '7,000 pages', mrp: 595, fits: ['G3010'] }),
  K({ id: 'gi70-bk', name: 'Canon GI-70 Black Ink', model: 'GI-70', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '6,000 pages', mrp: 875, fits: ['G6070', 'GM2070'] }),
  K({ id: 'gi70-cmy', name: 'Canon GI-70 Colour Ink (CMY)', model: 'GI-70', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow', yield: '7,700 pages', mrp: 655, fits: ['G6070'] }),
  K({ id: 'gi73-bk', name: 'Canon GI-73 Black Ink', model: 'GI-73', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '3,700 pages', mrp: 890, fits: ['G570', 'G670'] }),
  K({ id: 'gi73-cc', name: 'Canon GI-73 Colour Ink (CMY+G+R)', model: 'GI-73', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow, grey, red', yield: '8,000 pages', mrp: 890, fits: ['G570', 'G670'] }),
  K({ id: 'gi75-bk', name: 'Canon GI-75 Black Ink', model: 'GI-75', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '3,000 pages', mrp: 445, fits: ['GX1070', 'GX2070'] }),
  K({ id: 'gi75-cmy', name: 'Canon GI-75 Colour Ink (CMY)', model: 'GI-75', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow', yield: '3,000 pages', mrp: 495, fits: ['GX1070', 'GX2070'] }),
  K({ id: 'gi76-bk', name: 'Canon GI-76 Black Ink', model: 'GI-76', category: 'consumable', subcategory: 'ink-bottle', color: 'Black', yield: '6,000 pages', mrp: 795, fits: ['GX4070', 'GX5170', 'GX5570', 'GX7170'] }),
  K({ id: 'gi76-cmy', name: 'Canon GI-76 Colour Ink (CMY)', model: 'GI-76', category: 'consumable', subcategory: 'ink-bottle', color: 'Cyan, magenta, yellow', yield: '14,000 pages', mrp: 2095, fits: ['GX4070', 'GX5170', 'GX5570', 'GX7170'] }),
]

// ----------------------------------------------------------------------------
// 8.7  Ink cartridges
// ----------------------------------------------------------------------------
const inkCartridges = [
  K({ id: 'pg47', name: 'Canon PG-47 Black Cartridge', model: 'PG-47', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '400 pages', mrp: 720, fits: ['E470', 'E4570'] }),
  K({ id: 'cl57s', name: 'Canon CL-57S Colour Cartridge', model: 'CL-57S', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '180 pages', mrp: 820, fits: ['E470', 'E4570'] }),
  K({ id: 'cl57', name: 'Canon CL-57 Colour Cartridge', model: 'CL-57', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '300 pages', mrp: 1290, fits: ['E470', 'E4570'] }),
  K({ id: 'pg745xl', name: 'Canon PG-745XL Black Cartridge', model: 'PG-745XL', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '300 pages', mrp: 1460, fits: ['TS207', 'TS307a', 'MG2570S', 'MG2577S', 'MG3070S'] }),
  K({ id: 'cl746', name: 'Canon CL-746 Colour Cartridge', model: 'CL-746', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '180 pages', mrp: 1789, fits: ['TS207', 'TS307a', 'MG2570S', 'MG2577S', 'MG3070S'] }),
  K({ id: 'cl746xl', name: 'Canon CL-746XL Colour Cartridge', model: 'CL-746XL', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '300 pages', mrp: 2170, fits: ['TS207', 'TS307a', 'MG2570S', 'MG2577S', 'MG3070S'] }),
  K({ id: 'cl741', name: 'Canon CL-741 Colour Cartridge', model: 'CL-741', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '180 pages', mrp: 1896, fits: ['GM2070'] }),
  K({ id: 'cl741xl', name: 'Canon CL-741XL Colour Cartridge', model: 'CL-741XL', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '400 pages', mrp: 2945, fits: ['GM2070'] }),
  K({ id: 'pgi750', name: 'Canon PGI-750 Black Cartridge', model: 'PGI-750', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '300 pages', mrp: 1213, fits: ['iX6770', 'iP8770'] }),
  K({ id: 'pgi750xl', name: 'Canon PGI-750XL Black Cartridge', model: 'PGI-750XL', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '500 pages', mrp: 1687, fits: ['iX6770', 'iP8770'] }),
  K({ id: 'pgi755', name: 'Canon PGI-755 Black Cartridge', model: 'PGI-755', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '800 pages', mrp: 2094, fits: ['iX6770'] }),
  K({ id: 'cli751', name: 'Canon CLI-751 Magenta Cartridge', model: 'CLI-751', category: 'consumable', subcategory: 'ink-cartridge', color: 'Magenta', yield: '307–327 pages', mrp: 1000, fits: ['iX6770', 'iP8770'] }),
  K({ id: 'pgi35', name: 'Canon PGI-35 Black Cartridge', model: 'PGI-35', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '200 pages', mrp: 1189, fits: ['TR160'] }),
  K({ id: 'cli36', name: 'Canon CLI-36 Colour Cartridge', model: 'CLI-36', category: 'consumable', subcategory: 'ink-cartridge', color: 'Colour', yield: '260 pages', mrp: 1785, fits: ['TR160'] }),
  K({ id: 'cli65', name: 'Canon CLI-65 8-Colour Pack', model: 'CLI-65', category: 'consumable', subcategory: 'ink-cartridge', color: '8 colours', yield: 'Not listed', mrp: 1976, fits: ['PRO-200'] }),
  K({ id: 'pgi2700bk', name: 'Canon PGI-2700 Black Cartridge', model: 'PGI-2700', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '1,000 pages', mrp: 1885, fits: ['iB4170', 'MB5470'] }),
  K({ id: 'pgi2700cm', name: 'Canon PGI-2700 Cyan / Magenta', model: 'PGI-2700', category: 'consumable', subcategory: 'ink-cartridge', color: 'Cyan, magenta', yield: '700 pages', mrp: 1185, fits: ['iB4170', 'MB5470'] }),
  K({ id: 'pgi2700y', name: 'Canon PGI-2700 Yellow Cartridge', model: 'PGI-2700', category: 'consumable', subcategory: 'ink-cartridge', color: 'Yellow', yield: '700 pages', mrp: 1255, fits: ['iB4170', 'MB5470'] }),
  K({ id: 'pgi2700xl-bk', name: 'Canon PGI-2700XL Black Cartridge', model: 'PGI-2700XL', category: 'consumable', subcategory: 'ink-cartridge', color: 'Black', yield: '2,500 pages', mrp: 3560, fits: ['iB4170', 'MB5470'] }),
  K({ id: 'pgi2700xl-cmy', name: 'Canon PGI-2700XL Colour (CMY)', model: 'PGI-2700XL', category: 'consumable', subcategory: 'ink-cartridge', color: 'Cyan, magenta, yellow', yield: '1,500 pages', mrp: 2475, fits: ['iB4170', 'MB5470'] }),
]

// ----------------------------------------------------------------------------
// 8.8  Laser toner
// ----------------------------------------------------------------------------
const laserToner = [
  K({ id: 't925', name: 'Canon Toner 925', model: '925', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '1,600 pages', mrp: 6445, fits: ['MF3010'] }),
  K({ id: 't071', name: 'Canon Toner 071', model: '071', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '1,200 pages', mrp: 4675, fits: ['LBP122dw', 'LBP122dw II', 'MF275dw'] }),
  K({ id: 't071h', name: 'Canon Toner 071H', model: '071H', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '2,500 pages', mrp: 7645, fits: ['LBP122dw', 'LBP122dw II', 'MF275dw'] }),
  K({ id: 't072', name: 'Canon Toner 072', model: '072', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '1,400 pages', mrp: 4949, fits: ['LBP172dw', 'MF289dw'] }),
  K({ id: 't072h', name: 'Canon Toner 072H', model: '072H', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '4,100 pages', mrp: 11469, fits: ['LBP172dw', 'MF289dw'] }),
  K({ id: 't070', name: 'Canon Toner 070', model: '070', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '3,000 pages', mrp: 11575, fits: ['LBP246dw II', 'MF465dw II'] }),
  K({ id: 't070h', name: 'Canon Toner 070H', model: '070H', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '10,200 pages', mrp: 20070, fits: ['LBP246dw II', 'MF465dw II'] }),
  K({ id: 't056l', name: 'Canon Toner 056L', model: '056L', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '5,100 pages', mrp: 16800, fits: ['MF563x'] }),
  K({ id: 't056', name: 'Canon Toner 056', model: '056', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '10,000 pages', mrp: 24305, fits: ['MF563x'] }),
  K({ id: 't056h', name: 'Canon Toner 056H', model: '056H', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '21,000 pages', mrp: 32535, fits: ['MF563x'] }),
  K({ id: 't062', name: 'Canon Toner 062', model: '062', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '11,000 pages', mrp: 24610, fits: ['LBP456w'] }),
  K({ id: 't073l', name: 'Canon Toner 073L', model: '073L', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '11,500 pages', mrp: 19840, fits: ['LBP361dw'] }),
  K({ id: 't073', name: 'Canon Toner 073', model: '073', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '27,000 pages', mrp: 31605, fits: ['LBP361dw'] }),
  K({ id: 't077l', name: 'Canon Toner 077L', model: '077L', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '7,000 pages', mrp: 16099, fits: ['LBP468x'] }),
  K({ id: 't077', name: 'Canon Toner 077', model: '077', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '15,000 pages', mrp: 29799, fits: ['LBP468x'] }),
  K({ id: 't069-bk', name: 'Canon Toner 069 Black', model: '069', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '2,100 pages', mrp: 9765, fits: ['LBP674Cx II', 'MF752Cdw II'] }),
  K({ id: 't069-cmy', name: 'Canon Toner 069 Colour (each)', model: '069', category: 'consumable', subcategory: 'toner', color: 'Cyan, magenta, yellow', yield: '1,900 pages', mrp: 13135, fits: ['LBP674Cx II', 'MF752Cdw II'] }),
  K({ id: 't069h-bk', name: 'Canon Toner 069H Black', model: '069H', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '7,600 pages', mrp: 23090, fits: ['LBP674Cx II', 'MF752Cdw II'] }),
  K({ id: 't069h-cmy', name: 'Canon Toner 069H Colour (each)', model: '069H', category: 'consumable', subcategory: 'toner', color: 'Cyan, magenta, yellow', yield: '5,500 pages', mrp: 28270, fits: ['LBP674Cx II', 'MF752Cdw II'] }),
  K({ id: 't064-bk', name: 'Canon Toner 064 Black', model: '064', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '6,000 pages', mrp: 20045, fits: ['LBP732Cx'] }),
  K({ id: 't064-cmy', name: 'Canon Toner 064 Colour (each)', model: '064', category: 'consumable', subcategory: 'toner', color: 'Cyan, magenta, yellow', yield: '5,000 pages', mrp: 25220, fits: ['LBP732Cx'] }),
  K({ id: 't064h-bk', name: 'Canon Toner 064H Black', model: '064H', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '13,400 pages', mrp: 29375, fits: ['LBP732Cx'] }),
  K({ id: 't064h-cmy', name: 'Canon Toner 064H Colour (each)', model: '064H', category: 'consumable', subcategory: 'toner', color: 'Cyan, magenta, yellow', yield: '10,400 pages', mrp: 41500, fits: ['LBP732Cx'] }),
  K({ id: 't076l-bk', name: 'Canon Toner 076L Black', model: '076L', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '7,000 pages', mrp: 28579, fits: ['LBP811Cx'] }),
  K({ id: 't076l-cmy', name: 'Canon Toner 076L Colour (each)', model: '076L', category: 'consumable', subcategory: 'toner', color: 'Cyan, magenta, yellow', yield: '5,000 pages', mrp: 29010, fits: ['LBP811Cx'] }),
  K({ id: 't076-bk', name: 'Canon Toner 076 Black', model: '076', category: 'consumable', subcategory: 'toner', color: 'Black', yield: '15,000 pages', mrp: 41529, fits: ['LBP811Cx'] }),
  K({ id: 't076-cmy', name: 'Canon Toner 076 Colour (each)', model: '076', category: 'consumable', subcategory: 'toner', color: 'Cyan, magenta, yellow', yield: '14,000 pages', mrp: 62669, fits: ['LBP811Cx'] }),
]

// ----------------------------------------------------------------------------
// 8.9  Print heads, maintenance cartridges and photo paper
// ----------------------------------------------------------------------------
const maintenance = [
  K({ id: 'bh7', name: 'Canon BH-7 Black Print Head', model: 'BH-7', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1095, fits: ['G3010'] }),
  K({ id: 'ch7', name: 'Canon CH-7 Colour Print Head', model: 'CH-7', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1195, fits: ['G3010'] }),
  K({ id: 'bh70', name: 'Canon BH-70 Black Print Head', model: 'BH-70', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1595, fits: ['G6070', 'GM2070'] }),
  K({ id: 'ch70', name: 'Canon CH-70 Colour Print Head', model: 'CH-70', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1495, fits: ['G6070'] }),
  K({ id: 'ch71', name: 'Canon CH-71L / CH-71R Print Head (each)', model: 'CH-71L/R', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1890, fits: ['G570', 'G670'] }),
  K({ id: 'bhhg2', name: 'Canon BH-G2 Black Print Head', model: 'BH-G2', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1510, fits: ['GX1070', 'GX2070'] }),
  K({ id: 'chg2', name: 'Canon CH-G2 Colour Print Head', model: 'CH-G2', category: 'consumable', subcategory: 'print-head', yield: '', mrp: 1635, fits: ['GX1070', 'GX2070'] }),
  K({ id: 'mcg01', name: 'Canon MC-G01 Maintenance Cartridge', model: 'MC-G01', category: 'consumable', subcategory: 'maintenance', yield: '', mrp: 1165, fits: ['GX5570'] }),
  K({ id: 'mcg02', name: 'Canon MC-G02 Maintenance Cartridge', model: 'MC-G02', category: 'consumable', subcategory: 'maintenance', yield: '', mrp: 795, fits: ['G570', 'G670'] }),
  K({ id: 'mcg03', name: 'Canon MC-G03 Maintenance Cartridge', model: 'MC-G03', category: 'consumable', subcategory: 'maintenance', yield: '', mrp: 995, fits: ['GX4070'] }),
  K({ id: 'mcg04', name: 'Canon MC-G04 Maintenance Cartridge', model: 'MC-G04', category: 'consumable', subcategory: 'maintenance', yield: '', mrp: 765, fits: ['G3730', 'G3770'] }),
  K({ id: 'mcg05', name: 'Canon MC-G05 Maintenance Cartridge', model: 'MC-G05', category: 'consumable', subcategory: 'maintenance', yield: '', mrp: 965, fits: ['GX1070', 'GX2070'] }),
  K({ id: 'mcg07', name: 'Canon MC-G07 Maintenance Cartridge', model: 'MC-G07', category: 'consumable', subcategory: 'maintenance', yield: '', mrp: 855, fits: ['G4780'] }),
  K({ id: 'rp108', name: 'Canon RP-108 Paper and Ink Pack (108 sheets)', model: 'RP-108', category: 'consumable', subcategory: 'paper', yield: '108 sheets', mrp: 1645, fits: ['CP1500'] }),
]

// Plotter inks from section 8.10 — listed the same way, prices client pending
const plotterInks = [
  K({ id: 'pfi050', name: 'Canon PFI-050 Ink', model: 'PFI-050', category: 'consumable', subcategory: 'plotter-ink', mrp: null, stock: 'on-request', fits: ['plotter'] }),
  K({ id: 'pfi810', name: 'Canon PFI-810 Ink', model: 'PFI-810', category: 'consumable', subcategory: 'plotter-ink', mrp: null, stock: 'on-request', fits: ['plotter'] }),
  K({ id: 'pfi870', name: 'Canon PFI-870 Ink', model: 'PFI-870', category: 'consumable', subcategory: 'plotter-ink', mrp: null, stock: 'on-request', fits: ['plotter'] }),
  K({ id: 'pfi3810', name: 'Canon PFI-3810 Ink', model: 'PFI-3810', category: 'consumable', subcategory: 'plotter-ink', mrp: null, stock: 'on-request', fits: ['plotter'] }),
  K({ id: 'pfi3870', name: 'Canon PFI-3870 Ink', model: 'PFI-3870', category: 'consumable', subcategory: 'plotter-ink', mrp: null, stock: 'on-request', fits: ['plotter'] }),
  K({ id: 'pfi8000', name: 'Canon PFI-8000 Series Ink', model: 'PFI-8000', category: 'consumable', subcategory: 'plotter-ink', mrp: null, stock: 'on-request', fits: ['plotter'] }),
]

// ----------------------------------------------------------------------------
// Combined lists
// ----------------------------------------------------------------------------
export const machines = [
  ...inkTank,
  ...cartridge,
  ...photoA3,
  ...maxify,
  ...laserMono,
  ...laserColour,
  ...scanners,
  ...plotters,
  ...photocopiers,
]

export const consumables = [
  ...inkBottles,
  ...inkCartridges,
  ...laserToner,
  ...maintenance,
  ...plotterInks,
]

export const allProducts = [...machines, ...consumables]

export function findProduct(id) {
  return allProducts.find((p) => p.id === id)
}

/** Consumables that fit a machine's model code. */
export function matchingConsumables(modelCode) {
  const code = (modelCode || '').toUpperCase()
  return consumables.filter((c) => (c.fits || []).some((f) => f.toUpperCase() === code))
}

/** Machines that use a given consumable. */
export function machinesUsing(consumableId) {
  const c = findProduct(consumableId)
  if (!c) return []
  return machines.filter((m) => (c.fits || []).some((f) => f.toUpperCase() === m.model.toUpperCase()))
}

export const CATEGORY_LABELS = {
  'ink-tank': 'PIXMA Ink Tank',
  cartridge: 'PIXMA Cartridge',
  photo: 'Photo & A3',
  maxify: 'MAXIFY Office',
  'laser-mono': 'Laser (B&W)',
  'laser-colour': 'Laser (Colour)',
  plotter: 'Plotters',
  photocopier: 'Photocopiers',
  scanner: 'Scanners',
  consumable: 'Ink & Toner',
}

export const CONSUMABLE_SUB_LABELS = {
  'ink-bottle': 'Ink bottles',
  'ink-cartridge': 'Ink cartridges',
  toner: 'Laser toner',
  'print-head': 'Print heads',
  maintenance: 'Maintenance',
  paper: 'Photo paper',
  'plotter-ink': 'Plotter inks',
}

export const MACHINES_WITH_MRP = machines.filter((m) => m.mrp)
export const MACHINES_WITHOUT_MRP = machines.filter((m) => !m.mrp)
