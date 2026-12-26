export const SECTIONS = [
  { id: 'introduction', num: '00', title: 'Introduction', short: 'Introduction' },
  { id: 'evolution', num: '01', title: 'Evolution & Anatomy', short: 'Evolution' },
  { id: 'wordmark', num: '02', title: 'Wordmark & Icon', short: 'Wordmark' },
  { id: 'colour', num: '03', title: 'Colour', short: 'Colour' },
  { id: 'typography', num: '04', title: 'Typography', short: 'Typography' },
  { id: 'patterns', num: '05', title: 'Brand Patterns', short: 'Patterns' },
  { id: 'layout', num: '06', title: 'Layout', short: 'Layout' },
  { id: 'in-use', num: '07', title: 'In Use', short: 'In Use' },
  { id: 'video', num: '08', title: 'Video', short: 'Video' },
  { id: 'checklist', num: '09', title: 'Checklist', short: 'Checklist' },
] as const

export type SurfaceId = 'cream' | 'offwhite' | 'white' | 'terracotta' | 'chocolate' | 'black'

export type Surface = {
  id: SurfaceId
  label: string
  hex: string
  wordmarkSvg: string
  wordmarkPng: string
  wordmarkFile: string
  iconSvg: string
  iconPng: string
  iconFile: string
  note: string
}

export const SURFACES: Surface[] = [
  {
    id: 'cream',
    label: 'Cream',
    hex: '#F5F0E8',
    wordmarkSvg: '/assets/logos/svg/on-light-bg-logo.svg',
    wordmarkPng: '/assets/logos/png/on-light-bg-logo.png',
    wordmarkFile: 'on light bg logo.svg',
    iconSvg: '/assets/icons/svg/icon-on-light-bg.svg',
    iconPng: '/assets/icons/png/icon-on-light-bg.png',
    iconFile: 'icon - on light bg logo.svg',
    note: 'Default. Terracotta letters, chocolate full stop.',
  },
  {
    id: 'offwhite',
    label: 'Off-white',
    hex: '#F8F7F5',
    wordmarkSvg: '/assets/logos/svg/on-light-bg-logo.svg',
    wordmarkPng: '/assets/logos/png/on-light-bg-logo.png',
    wordmarkFile: 'on light bg logo.svg',
    iconSvg: '/assets/icons/svg/icon-on-light-bg.svg',
    iconPng: '/assets/icons/png/icon-on-light-bg.png',
    iconFile: 'icon - on light bg logo.svg',
    note: 'Light ground. Same file as cream.',
  },
  {
    id: 'white',
    label: 'White',
    hex: '#FFFFFF',
    wordmarkSvg: '/assets/logos/svg/on-light-bg-logo.svg',
    wordmarkPng: '/assets/logos/png/on-light-bg-logo.png',
    wordmarkFile: 'on light bg logo.svg',
    iconSvg: '/assets/icons/svg/icon-on-light-bg.svg',
    iconPng: '/assets/icons/png/icon-on-light-bg.png',
    iconFile: 'icon - on light bg logo.svg',
    note: 'Also on white. Same file as cream.',
  },
  {
    id: 'terracotta',
    label: 'Terracotta',
    hex: '#CF693D',
    wordmarkSvg: '/assets/logos/svg/on-teal-logo.svg',
    wordmarkPng: '/assets/logos/png/on-teal-logo.png',
    wordmarkFile: 'on teal logo.svg',
    iconSvg: '/assets/icons/svg/icon-on-teal.svg',
    iconPng: '/assets/icons/png/icon-on-teal.png',
    iconFile: 'icon - on teal logo.svg',
    note: 'White letters, chocolate full stop. The file is named on teal.',
  },
  {
    id: 'chocolate',
    label: 'Chocolate',
    hex: '#1C1714',
    wordmarkSvg: '/assets/logos/svg/on-charcoal-logo.svg',
    wordmarkPng: '/assets/logos/png/on-charcoal-logo.png',
    wordmarkFile: 'on charcoal logo.svg',
    iconSvg: '/assets/icons/svg/icon-on-charcoal.svg',
    iconPng: '/assets/icons/png/icon-on-charcoal.png',
    iconFile: 'icon - on charcoal logo.svg',
    note: 'White letters, terracotta full stop.',
  },
  {
    id: 'black',
    label: 'Black',
    hex: '#000000',
    wordmarkSvg: '/assets/logos/svg/on-black-logo.svg',
    wordmarkPng: '/assets/logos/png/on-black-logo.png',
    wordmarkFile: 'on black logo.svg',
    iconSvg: '/assets/icons/svg/icon-on-black.svg',
    iconPng: '/assets/icons/png/icon-on-black.png',
    iconFile: 'icon - on black logo.svg',
    note: 'All white. Use where colour cannot print.',
  },
]

export const COLOURS = [
  {
    group: 'Primary',
    name: 'Cream',
    hex: '#F5F0E8',
    rgb: '245 240 232',
    role: 'The ground. Backgrounds, panels, and the inside of the website pill.',
  },
  {
    group: 'Primary',
    name: 'Chocolate',
    hex: '#1C1714',
    rgb: '28 23 20',
    role: 'Text, outlines, the full stop, and dark grounds.',
  },
  {
    group: 'Primary',
    name: 'Terracotta',
    hex: '#CF693D',
    rgb: '207 105 61',
    role: 'Headlines and the letters of the wordmark.',
  },
  {
    group: 'Secondary',
    name: 'Off-white',
    hex: '#F8F7F5',
    rgb: '248 247 245',
    role: 'Plain backgrounds for websites and institutions.',
  },
  {
    group: 'Secondary',
    name: 'Burnt orange',
    hex: '#CA4C16',
    rgb: '202 76 22',
    role: 'Call-to-action buttons only. One button colour per screen.',
  },
  {
    group: 'Secondary',
    name: 'Dark green',
    hex: '#0F602F',
    rgb: '15 96 47',
    role: 'Call-to-action buttons only. One button colour per screen.',
  },
] as const

export const PAIRINGS = [
  { fg: '#1C1714', bg: '#F5F0E8', label: 'Chocolate on Cream', ratio: '15.7:1', verdict: 'AA text' },
  { fg: '#CF693D', bg: '#F5F0E8', label: 'Terracotta on Cream', ratio: '3.2:1', verdict: 'Large text only' },
  { fg: '#F5F0E8', bg: '#1C1714', label: 'Cream on Chocolate', ratio: '15.7:1', verdict: 'AA text' },
  { fg: '#F5F0E8', bg: '#CF693D', label: 'Cream on Terracotta', ratio: '3.2:1', verdict: 'Large text only' },
  { fg: '#FFFFFF', bg: '#CA4C16', label: 'White on Burnt orange', ratio: '4.6:1', verdict: 'AA text' },
  { fg: '#FFFFFF', bg: '#0F602F', label: 'White on Dark green', ratio: '7.7:1', verdict: 'AA text' },
  { fg: '#1C1714', bg: '#F8F7F5', label: 'Chocolate on Off-white', ratio: '16.6:1', verdict: 'AA text' },
] as const

export const CHECKS = [
  'The wordmark is the master SVG, not retyped.',
  'The file matches the background.',
  'Full-stop clear space on every side.',
  'At least 24 px or 8 mm tall.',
  'Headings in Poppins, body in DM Sans Medium or Regular.',
  'Orange or green only on a button.',
  'Website reads WWW.RAVEXCONSULT.ORG.',
]

export function contrastRatio(fg: string, bg: string) {
  const lum = (hex: string) => {
    const n = hex.replace('#', '')
    const channels = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    const lin = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
  }
  const a = lum(fg)
  const b = lum(bg)
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

export async function copyText(value: string) {
  await navigator.clipboard.writeText(value)
}

export async function copySvg(path: string) {
  const response = await fetch(path)
  const text = await response.text()
  await navigator.clipboard.writeText(text)
}
