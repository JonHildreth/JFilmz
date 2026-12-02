const DEFAULT_SCORES = { plot: 8, acting: 8, visuals: 8, character: 8 }

export function calcOverall(scores = DEFAULT_SCORES) {
  const sum =
    Number(scores.plot ?? 8) +
    Number(scores.acting ?? 8) +
    Number(scores.visuals ?? 8) +
    Number(scores.character ?? 8)
  return Number((sum / 4).toFixed(1))
}

const CATEGORIES = [
  { key: 'plot', label: 'Plot' },
  { key: 'acting', label: 'Acting' },
  { key: 'visuals', label: 'Visuals' },
  { key: 'character', label: 'Character Dev' },
]

export function RatingSliders({
  scores = DEFAULT_SCORES,
  onChange,
  textColor = 'text-red-400',
  accentClass = 'accent-red-500',
}) {
  const overall = calcOverall(scores)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Overall Average
        </span>
        <span className={`text-xl font-bold ${textColor}`}>{overall.toFixed(1)} / 10</span>
      </div>

      {CATEGORIES.map(({ key, label }) => (
        <div key={key}>
          <div className="flex justify-between text-xs">
            <span className="font-medium text-zinc-300">{label}</span>
            <span className={`font-bold ${textColor}`}>{Number(scores[key] ?? 8).toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={scores[key] ?? 8}
            onChange={(e) => onChange({ ...scores, [key]: Number(e.target.value) })}
            className={`mt-1 w-full ${accentClass}`}
          />
        </div>
      ))}
    </div>
  )
}

export function RatingBreakdown({ item }) {
  if (item?.rating_plot == null) return null
  return (
    <div className="mt-2 grid grid-cols-4 gap-1.5 text-center">
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">Plot</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_plot}</p>
      </div>
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">Acting</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_acting}</p>
      </div>
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">Visuals</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_visuals}</p>
      </div>
      <div className="rounded-lg bg-zinc-950/80 px-1.5 py-1">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">Char</p>
        <p className="text-xs font-bold text-zinc-200">{item.rating_character}</p>
      </div>
    </div>
  )
}