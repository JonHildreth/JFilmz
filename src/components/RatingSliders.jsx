import { useLang } from '../lib/i18n'

const DEFAULT_SCORES = { plot: 5, acting: 5, visuals: 5, character: 5 }

export function calcOverall(scores = DEFAULT_SCORES) {
  const sum =
    Number(scores.plot ?? 5) +
    Number(scores.acting ?? 5) +
    Number(scores.visuals ?? 5) +
    Number(scores.character ?? 5)
  return Number((sum / 4).toFixed(1))
}

export function RatingSliders({
  scores = DEFAULT_SCORES,
  onChange,
  textColor = 'text-red-400',
  accentClass = 'accent-red-500',
}) {
  const { t } = useLang()
  const overall = calcOverall(scores)

  const categories = [
    { key: 'plot', label: t.plot },
    { key: 'acting', label: t.acting },
    { key: 'visuals', label: t.visuals },
    { key: 'character', label: t.character },
  ]

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {t.overallAvg}
        </span>
        <span className={`text-xl font-bold ${textColor}`}>{overall.toFixed(1)} / 10</span>
      </div>

      {categories.map(({ key, label }) => (
        <div key={key}>
          <div className="flex justify-between text-xs">
            <span className="font-medium text-zinc-300">{label}</span>
            <span className={`font-bold ${textColor}`}>{Number(scores[key] ?? 5).toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={scores[key] ?? 5}
            onChange={(e) => onChange({ ...scores, [key]: Number(e.target.value) })}
            className={`mt-1 w-full ${accentClass}`}
          />
        </div>
      ))}
    </div>
  )
}

export function RatingBreakdown({ item }) {
  const { t } = useLang()
  if (item?.rating_plot == null) return null
  return (
    <div className="mt-2 grid grid-cols-4 gap-1.5 text-center">
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">{t.plot}</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_plot}</p>
      </div>
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">{t.acting}</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_acting}</p>
      </div>
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">{t.visuals}</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_visuals}</p>
      </div>
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">{t.charShort}</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_character}</p>
      </div>
    </div>
  )
}