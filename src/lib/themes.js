export const COLOR_THEMES = {
  rose: {
    name: 'JFilmz Crimson',
    swatch: 'bg-red-600',
    badge: 'bg-red-600/15 text-red-300 border-red-500/35',
    button: 'bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 text-white shadow-lg shadow-red-950/50',
    border: 'border-red-900/50',
    glow: 'from-red-950/40 via-[#0d0a0c] to-[#070709]',
    text: 'text-red-400',
    ambientGlow: 'rgba(220, 38, 38, 0.22)',
    navActive: 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.55)]',
    headerBorder: 'border-red-950/45',
    slider: 'accent-red-500',
  },
  amber: {
    name: 'Gold Oscar',
    swatch: 'bg-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    button: 'bg-amber-400 hover:bg-amber-300 text-zinc-950 shadow-lg shadow-amber-950/40',
    border: 'border-amber-500/30',
    glow: 'from-amber-500/20 via-zinc-900 to-[#070709]',
    text: 'text-amber-400',
    ambientGlow: 'rgba(245, 158, 11, 0.20)',
    navActive: 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]',
    headerBorder: 'border-amber-950/45',
    slider: 'accent-amber-400',
  },
  emerald: {
    name: 'Emerald',
    swatch: 'bg-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    button: 'bg-emerald-400 hover:bg-emerald-300 text-zinc-950 shadow-lg shadow-emerald-950/40',
    border: 'border-emerald-500/30',
    glow: 'from-emerald-500/20 via-zinc-900 to-[#070709]',
    text: 'text-emerald-400',
    ambientGlow: 'rgba(16, 185, 129, 0.20)',
    navActive: 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.55)]',
    headerBorder: 'border-emerald-950/45',
    slider: 'accent-emerald-400',
  },
  cyan: {
    name: 'Midnight',
    swatch: 'bg-cyan-400',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    button: 'bg-cyan-400 hover:bg-cyan-300 text-zinc-950 shadow-lg shadow-cyan-950/40',
    border: 'border-cyan-500/30',
    glow: 'from-cyan-500/20 via-zinc-900 to-[#070709]',
    text: 'text-cyan-400',
    ambientGlow: 'rgba(6, 182, 212, 0.20)',
    navActive: 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.55)]',
    headerBorder: 'border-cyan-950/45',
    slider: 'accent-cyan-400',
  },
  violet: {
    name: 'Violet Noir',
    swatch: 'bg-violet-400',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    button: 'bg-violet-500 hover:bg-violet-400 text-white shadow-lg shadow-violet-950/40',
    border: 'border-violet-500/30',
    glow: 'from-violet-500/20 via-zinc-900 to-[#070709]',
    text: 'text-violet-400',
    ambientGlow: 'rgba(139, 92, 246, 0.22)',
    navActive: 'text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.55)]',
    headerBorder: 'border-violet-950/45',
    slider: 'accent-violet-400',
  },
  orange: {
    name: 'Retro VHS',
    swatch: 'bg-orange-500',
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    button: 'bg-orange-500 hover:bg-orange-400 text-zinc-950 shadow-lg shadow-orange-950/40',
    border: 'border-orange-500/30',
    glow: 'from-orange-500/20 via-zinc-900 to-[#070709]',
    text: 'text-orange-400',
    ambientGlow: 'rgba(249, 115, 22, 0.20)',
    navActive: 'text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.55)]',
    headerBorder: 'border-orange-950/45',
    slider: 'accent-orange-400',
  },
}

export const FONT_STYLES = {
  sans: { name: 'Modern', className: 'font-club-sans' },
  serif: { name: 'Editorial', className: 'font-club-serif' },
  mono: { name: 'Typewriter', className: 'font-club-mono' },
}

const toSvgUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`

export const PRESET_AVATARS = [
  {
    id: 'eye',
    label: 'Crimson Eye',
    url: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#09090b"/><path d="M10 50C25 25 40 18 50 18C60 18 75 25 90 50C75 75 60 82 50 82C40 82 25 75 10 50Z" fill="#14090c" stroke="#dc2626" stroke-width="5"/><circle cx="50" cy="50" r="15" fill="#ef4444"/><circle cx="50" cy="50" r="7" fill="#09090b"/></svg>`),
  },
  {
    id: 'reel',
    label: 'Film Reel',
    url: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#111116"/><circle cx="50" cy="50" r="34" fill="#18181b" stroke="#f59e0b" stroke-width="4"/><circle cx="50" cy="28" r="7" fill="#09090b"/><circle cx="50" cy="72" r="7" fill="#09090b"/><circle cx="28" cy="50" r="7" fill="#09090b"/><circle cx="72" cy="50" r="7" fill="#09090b"/><circle cx="50" cy="50" r="5" fill="#f59e0b"/></svg>`),
  },
  {
    id: 'clapper',
    label: 'Director',
    url: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0b1314"/><rect x="20" y="34" width="60" height="44" rx="6" fill="#18181b" stroke="#22d3ee" stroke-width="4"/><path d="M20 34L80 34L74 22L18 26Z" fill="#22d3ee"/><line x1="34" y1="34" x2="44" y2="24" stroke="#09090b" stroke-width="4"/><line x1="56" y1="34" x2="66" y2="24" stroke="#09090b" stroke-width="4"/></svg>`),
  },
  {
    id: 'popcorn',
    label: 'Popcorn',
    url: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#140f0a"/><circle cx="38" cy="34" r="11" fill="#fde68a"/><circle cx="52" cy="29" r="12" fill="#fef3c7"/><circle cx="64" cy="35" r="10" fill="#fde68a"/><polygon points="28,42 72,42 64,82 36,82" fill="#ef4444" stroke="#ffffff" stroke-width="3"/></svg>`),
  },
  {
    id: 'noir',
    label: 'Noir Mask',
    url: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#120e1a"/><path d="M22 24H78V54C78 72 50 84 50 84C50 84 22 72 22 54V24Z" fill="#1e1b2e" stroke="#a78bfa" stroke-width="4"/><circle cx="38" cy="46" r="6" fill="#a78bfa"/><circle cx="62" cy="46" r="6" fill="#a78bfa"/><path d="M40 64Q50 70 60 64" stroke="#a78bfa" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`),
  },
]

export const PRESET_BACKGROUNDS = []

const customAvatarModules = import.meta.glob('../assets/avatars/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  import: 'default',
})
const customBgModules = import.meta.glob('../assets/backgrounds/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  import: 'default',
})

function mapGlobToPresets(modules) {
  return Object.entries(modules).map(([path, url]) => {
    const file = path.split('/').pop() || 'Custom'
    const label = file.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')
    return { id: file, label, url }
  })
}

export const ALL_AVATARS = [...mapGlobToPresets(customAvatarModules), ...PRESET_AVATARS]
export const ALL_BACKGROUNDS = [...mapGlobToPresets(customBgModules), ...PRESET_BACKGROUNDS]
export function resolveMediaUrl(url, kind = 'bg') {
  if (!url) return null
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url
  }
  const list = kind === 'avatar' ? ALL_AVATARS : ALL_BACKGROUNDS
  const rawName = url.replace(/^preset:/, '').split('/').pop()?.split('?')[0] || ''
  const cleanBase = rawName.replace(/-[A-Za-z0-9_-]{6,}(?=\.[^.]+$)/, '').toLowerCase()

  const found = list.find((item) => {
    const itemName = item.id.toLowerCase()
    const itemBase = itemName.replace(/\.[^.]+$/, '')
    return (
      itemName === rawName.toLowerCase() ||
      itemName === cleanBase ||
      rawName.toLowerCase().startsWith(itemBase)
    )
  })
  return found ? found.url : url
}