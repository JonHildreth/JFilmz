import { useState } from 'react'
import { Sparkles, Users, User, Plus, Check, Film, RefreshCw, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { searchMovies, getPosterUrl } from '../lib/tmdb'
import { fetchCreditsBrief, useFavMatch } from '../lib/favMatch'
import { useLang } from '../lib/i18n'
import { MovieInfoPanel } from '../components/MovieInfo'

const GENRE_CATEGORIES = [
  { val: 'Thriller', en: 'Thriller', id: 'Thriller' },
  { val: 'Crime', en: 'Crime', id: 'Kriminal' },
  { val: 'Sci-Fi', en: 'Sci-Fi', id: 'Sci-Fi' },
  { val: 'Action', en: 'Action', id: 'Aksi' },
  { val: 'Horror', en: 'Horror', id: 'Horor' },
  { val: 'Mystery', en: 'Mystery', id: 'Misteri' },
  { val: 'Drama', en: 'Drama', id: 'Drama' },
  { val: 'Comedy', en: 'Comedy', id: 'Komedi' },
]

const VIBE_CATEGORIES = [
  { val: '90s Classic', en: '90s Classic', id: 'Klasik 90-an' },
  { val: '2000s', en: '2000s', id: '2000-an' },
  { val: '2020+', en: '2020+', id: 'Terbaru (2020+)' },
  { val: 'Under 2h', en: 'Under 2h', id: 'Di Bawah 2 Jam' },
  { val: 'Mind-Bending', en: 'Mind-Bending', id: 'Mind-Bending' },
  { val: 'Hidden Gem', en: 'Hidden Gem', id: 'Hidden Gem' },
  { val: 'Visual Feast', en: 'Visual Feast', id: 'Visual Memukau' },
]

function PickPosterCard({ pick, index, isSelected, profiles, onSelect }) {
  const tmdb = pick.tmdb
  const favMatches = useFavMatch(tmdb ? { tmdb_id: tmdb.id } : null, profiles)
  const hasFav = favMatches.length > 0

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{ animationDelay: `${index * 240}ms` }}
      className={`animate-pick-reveal group relative flex flex-col text-left transition active:scale-[0.97] ${
        isSelected ? 'scale-[1.02]' : ''
      }`}
    >
      <div
        className={`relative aspect-[2/3] w-full overflow-hidden rounded-2xl border bg-zinc-900 shadow-xl transition ${
          hasFav
            ? 'animate-fav-glow'
            : isSelected
              ? 'border-red-500 ring-2 ring-red-500/50'
              : 'border-zinc-800 group-hover:border-zinc-600'
        }`}
      >
        {tmdb?.poster_path ? (
          <img
            src={getPosterUrl(tmdb.poster_path, 'w342')}
            alt={tmdb.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-2 text-center">
            <Film className="h-6 w-6 text-zinc-600" />
          </div>
        )}

        {hasFav && (
          <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-full border border-amber-400/40 bg-black/85 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 backdrop-blur-sm">
            <Sparkles className="h-2.5 w-2.5" /> Fav
          </span>
        )}

        {isSelected && (
          <div className="absolute inset-0 rounded-2xl bg-red-500/10 ring-2 ring-inset ring-red-500" />
        )}
      </div>

      <p className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-tight text-zinc-200">
        {tmdb?.title || pick.title}
      </p>
      <p className="text-[10px] text-zinc-500">
        {tmdb?.release_date?.slice(0, 4) || pick.year}
      </p>
    </button>
  )
}

function SelectedPickDetails({ pick, profiles, clubMovies, user, nominatingId, onNominate, onClose }) {
  const { t } = useLang()
  const tmdb = pick.tmdb
  const favMatches = useFavMatch(tmdb ? { tmdb_id: tmdb.id } : null, profiles)
  const alreadyOnBallot =
    tmdb &&
    clubMovies.some(
      (m) => m.tmdb_id === tmdb.id && (m.status === 'voting' || m.status === 'current')
    )

  return (
    <div className="animate-pick-reveal">
      <div
        className={`rounded-3xl border bg-zinc-900/85 p-4 shadow-2xl ${
          favMatches.length > 0 ? 'animate-fav-glow' : 'border-zinc-800'
        }`}
      >
        {favMatches.length > 0 && (
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
            <Sparkles className="h-3 w-3" />
            {favMatches.map((m) => `${m.username}'s Fav: ${m.person}`).join(' • ')}
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white">
              {tmdb?.title || pick.title}{' '}
              <span className="text-xs font-normal text-zinc-400">
                ({tmdb?.release_date?.slice(0, 4) || pick.year})
              </span>
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-300">{pick.reason}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {tmdb && <MovieInfoPanel tmdbId={tmdb.id} />}

        {tmdb && user && (
          <button
            type="button"
            disabled={alreadyOnBallot || nominatingId === tmdb.id}
            onClick={() => onNominate(tmdb)}
            className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold transition ${
              alreadyOnBallot
                ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                : 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow-lg shadow-red-950/40 hover:from-red-400 hover:to-red-600'
            }`}
          >
            {alreadyOnBallot ? (
              <>
                <Check className="h-4 w-4" /> {t.alreadyOnBallot}
              </>
            ) : nominatingId === tmdb.id ? (
              t.addingBallot
            ) : (
              <>
                <Plus className="h-4 w-4" /> {t.nominateNext}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export default function ConciergePage({
  profiles,
  personalLogs,
  clubReviews,
  clubMovies,
  user,
  onRefresh,
}) {
  const { lang, t } = useLang()
  const [mode, setMode] = useState('solo')
  const [prompt, setPrompt] = useState('')
  const [selectedCats, setSelectedCats] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [intro, setIntro] = useState('')
  const [picks, setPicks] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [seenSuggestions, setSeenSuggestions] = useState([])
  const [nominatingId, setNominatingId] = useState(null)
  const [runKey, setRunKey] = useState(0)

  function toggleCategory(catVal) {
    setSelectedCats((prev) =>
      prev.includes(catVal) ? prev.filter((c) => c !== catVal) : [...prev, catVal]
    )
  }

  function getExclusions() {
    const excludedIds = new Set()
    const excludedTitles = new Set(seenSuggestions.map((item) => item.toLowerCase().trim()))

    clubMovies.forEach((m) => {
      if (m.tmdb_id) excludedIds.add(Number(m.tmdb_id))
      if (m.title) excludedTitles.add(m.title.toLowerCase().trim())
    })

    const relevantLogs =
      mode === 'club'
        ? personalLogs
        : personalLogs.filter((l) => l.user_id === user?.id)

    relevantLogs.forEach((l) => {
      if (l.tmdb_id) excludedIds.add(Number(l.tmdb_id))
      if (l.title) excludedTitles.add(l.title.toLowerCase().trim())
    })

    const relevantReviews =
      mode === 'club'
        ? clubReviews
        : clubReviews.filter((r) => r.user_id === user?.id)

    relevantReviews.forEach((r) => {
      const m = clubMovies.find((cm) => cm.id === r.club_movie_id)
      if (m?.tmdb_id) excludedIds.add(Number(m.tmdb_id))
      if (m?.title) excludedTitles.add(m.title.toLowerCase().trim())
    })

    return { excludedIds, excludedTitles }
  }

  function buildTasteSummary() {
    const targetProfiles =
      mode === 'club' ? profiles : profiles.filter((p) => p.id === user?.id)

    const lines = targetProfiles.map((prof) => {
      const logs = personalLogs.filter((l) => l.user_id === prof.id)
      const revs = clubReviews
        .filter((r) => r.user_id === prof.id)
        .map((r) => {
          const m = clubMovies.find((cm) => cm.id === r.club_movie_id)
          return {
            title: m?.title || 'Unknown',
            rating: r.rating,
            rating_plot: r.rating_plot,
            rating_acting: r.rating_acting,
            rating_visuals: r.rating_visuals,
            rating_character: r.rating_character,
            review: r.notes,
          }
        })

      const combined = [...logs, ...revs].sort((a, b) => Number(b.rating) - Number(a.rating))
      const top = combined.slice(0, 8).map(
        (m) =>
          `${m.title} (${m.rating}/10${
            m.rating_plot != null
              ? ` [Plot:${m.rating_plot}, Act:${m.rating_acting}, Vis:${m.rating_visuals}, Char:${m.rating_character}]`
              : ''
          }${m.review ? ` "${m.review.slice(0, 60)}"` : ''})`
      )
      const low = combined
        .filter((m) => Number(m.rating) <= 5.5)
        .slice(-4)
        .map((m) => `${m.title} (${m.rating}/10)`)

      return [
        `Member: ${prof.username}`,
        prof.favorite_director ? `Favorite Director: ${prof.favorite_director}` : null,
        prof.favorite_actor ? `Favorite Actor: ${prof.favorite_actor}` : null,
        top.length ? `Top Rated: ${top.join('; ')}` : 'No movies rated yet.',
        low.length ? `Disliked: ${low.join('; ')}` : null,
      ]
        .filter(Boolean)
        .join('\n')
    })

    const { excludedTitles } = getExclusions()

    return {
      tasteSummary: lines.join('\n\n'),
      excludeTitles: Array.from(excludedTitles),
    }
  }

  async function handleFindMovies(e) {
    if (e) e.preventDefault()
    if (!user || loading) return

    setLoading(true)
    setError('')
    setSelectedIndex(null)

    try {
      const { tasteSummary, excludeTitles } = buildTasteSummary()
      const { excludedIds, excludedTitles } = getExclusions()

      const res = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          lang,
          prompt: [
            selectedCats.length ? `Categories: ${selectedCats.join(', ')}` : '',
            prompt.trim(),
          ]
            .filter(Boolean)
            .join(' — '),
          tasteSummary,
          excludeTitles,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to get picks')

      const aiPicks = data.picks || []

      const hydrated = await Promise.all(
        aiPicks.map(async (pick) => {
          try {
            const results = await searchMovies(pick.title, lang)
            const exact =
              results.find((r) =>
                pick.year ? r.release_date?.startsWith(String(pick.year)) : false
              ) || results[0]
            return { ...pick, tmdb: exact || null }
          } catch {
            return { ...pick, tmdb: null }
          }
        })
      )

      const freshThree = hydrated
        .filter((item) => {
          if (!item.tmdb) return false
          if (excludedIds.has(Number(item.tmdb.id))) return false
          if (excludedTitles.has(item.tmdb.title.toLowerCase().trim())) return false
          if (excludedTitles.has(item.title.toLowerCase().trim())) return false
          return true
        })
        .slice(0, 3)

      setIntro(data.intro || '')
      setPicks(freshThree)
      setRunKey((k) => k + 1)
      setSeenSuggestions((prev) => [
        ...prev,
        ...freshThree.map((p) => p.tmdb?.title || p.title),
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleNominate(tmdbMovie) {
    if (!user || !tmdbMovie) return
    setNominatingId(tmdbMovie.id)
    try {
      const credits = await fetchCreditsBrief(tmdbMovie.id)
      await supabase.from('club_movies').insert({
        tmdb_id: tmdbMovie.id,
        title: tmdbMovie.title,
        poster_path: tmdbMovie.poster_path,
        release_year: tmdbMovie.release_date?.slice(0, 4) || '',
        overview: tmdbMovie.overview || '',
        director: credits.director,
        cast_names: credits.castList.join(', '),
        status: 'voting',
        picked_by: user.id,
        won_nomination: false,
      })
      await onRefresh()
    } finally {
      setNominatingId(null)
    }
  }

  const selectedPick = selectedIndex !== null ? picks[selectedIndex] : null

  return (
    <div className="space-y-5 pb-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
          {t.conciergeSub}
        </p>
        <h1 className="font-cinema text-2xl font-bold tracking-wide text-white">
          {t.nextWatchPicks}
        </h1>
      </div>

      <form
        onSubmit={handleFindMovies}
        className="space-y-3 rounded-3xl border border-zinc-800/90 bg-zinc-900/50 p-4"
      >
        <div className="grid grid-cols-2 rounded-2xl border border-zinc-800 bg-[#070709] p-1">
          <button
            type="button"
            onClick={() => setMode('solo')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              mode === 'solo'
                ? 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            {t.myTaste}
          </button>
          <button
            type="button"
            onClick={() => setMode('club')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              mode === 'club'
                ? 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            {t.clubBlend}
          </button>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {t.genresVibes}
            </span>
            {selectedCats.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCats([])}
                className="text-[10px] font-semibold text-red-400 hover:underline"
              >
                {t.clear} ({selectedCats.length})
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {GENRE_CATEGORIES.map((cat) => {
              const active = selectedCats.includes(cat.val)
              return (
                <button
                  key={cat.val}
                  type="button"
                  onClick={() => toggleCategory(cat.val)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-red-500/60 bg-red-600/25 text-red-200'
                      : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {lang === 'id' ? cat.id : cat.en}
                </button>
              )
            })}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {VIBE_CATEGORIES.map((cat) => {
              const active = selectedCats.includes(cat.val)
              return (
                <button
                  key={cat.val}
                  type="button"
                  onClick={() => toggleCategory(cat.val)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                      : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {lang === 'id' ? cat.id : cat.en}
                </button>
              )
            })}
          </div>
        </div>

        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={t.promptPlaceholder}
          className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5 text-base text-white outline-none focus:border-red-500"
        />

        <button
          type="submit"
          disabled={!user || loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-red-500 to-red-700 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition hover:from-red-400 hover:to-red-600 disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              {t.readingTaste}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {picks.length > 0 ? t.find3New : t.find3}
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {!loading && picks.length > 0 && (
        <div key={runKey} className="space-y-4">
          {intro && (
            <p className="animate-pick-reveal px-1 text-xs italic text-zinc-400">
              “{intro}” <span className="not-italic text-zinc-600">{t.tapPoster}</span>
            </p>
          )}

          <div className="grid grid-cols-3 gap-3">
            {picks.map((pick, idx) => (
              <PickPosterCard
                key={`${pick.title}-${idx}`}
                pick={pick}
                index={idx}
                isSelected={selectedIndex === idx}
                profiles={profiles}
                onSelect={() => setSelectedIndex(selectedIndex === idx ? null : idx)}
              />
            ))}
          </div>

          {selectedPick && (
            <SelectedPickDetails
              pick={selectedPick}
              profiles={profiles}
              clubMovies={clubMovies}
              user={user}
              nominatingId={nominatingId}
              onNominate={handleNominate}
              onClose={() => setSelectedIndex(null)}
            />
          )}
        </div>
      )}
    </div>
  )
}