import { useEffect, useState } from 'react'
import { Info, ChevronUp, Clock, Film, Users, X, Tv } from 'lucide-react'
import { getMovieFullInfo, getPosterUrl } from '../lib/tmdb'

export function MovieInfoButton({ expanded, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
        expanded
          ? 'border-zinc-600 bg-zinc-700 text-white'
          : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
      }`}
    >
      {expanded ? <ChevronUp className="h-3 w-3" /> : <Info className="h-3 w-3" />}
      {expanded ? 'Hide' : 'Info'}
    </button>
  )
}

export function MovieInfoPanel({ tmdbId }) {
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(false)

    getMovieFullInfo(tmdbId)
      .then((data) => {
        if (active) setInfo(data)
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tmdbId])

  if (loading) {
    return (
      <div className="mt-3 border-t border-white/10 pt-3 text-xs text-zinc-500">
        Loading synopsis, streaming & scores...
      </div>
    )
  }

  if (error || !info) {
    return (
      <div className="mt-3 border-t border-white/10 pt-3 text-xs text-rose-400">
        Couldn’t load movie details right now.
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3 text-xs">
      {/* Full Synopsis */}
      {info.overview && (
        <p className="leading-relaxed text-zinc-300">{info.overview}</p>
      )}

      {/* External Scores + Runtime */}
      <div className="flex flex-wrap items-center gap-2">
        {info.imdbScore && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-yellow-500/30 bg-yellow-500/15 px-2 py-0.5 font-bold text-yellow-300">
            IMDb {info.imdbScore}
          </span>
        )}
        {info.rtScore && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/15 px-2 py-0.5 font-bold text-red-300">
            🍅 {info.rtScore}
          </span>
        )}
        {info.popcornScore && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 font-bold text-amber-300">
            🍿 {info.popcornScore}
          </span>
        )}
        {!info.imdbScore && !info.rtScore && info.tmdbScore && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-0.5 font-semibold text-zinc-300">
            TMDB {info.tmdbScore}
          </span>
        )}
        {info.runtime && (
          <span className="inline-flex items-center gap-1 text-zinc-400">
            <Clock className="h-3 w-3" />
            {info.runtime}m
          </span>
        )}
      </div>

      {info.ratingsError && (
        <p className="text-[10px] text-amber-400/80">Ratings: {info.ratingsError}</p>
      )}

      {/* Where to Stream */}
      {info.providers?.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
            <Tv className="h-3 w-3" /> Stream:
          </span>
          {info.providers.map((p) => (
            <div
              key={p.id}
              title={p.name}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/90 px-2 py-0.5"
            >
              {p.logo && <img src={p.logo} alt={p.name} className="h-4 w-4 rounded" />}
              <span className="text-[10px] font-medium text-zinc-300">{p.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Genres */}
      {info.genres.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {info.genres.map((g) => (
            <span
              key={g}
              className="rounded-full border border-zinc-800 bg-zinc-950/90 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300"
            >
              {g}
            </span>
          ))}
        </div>
      )}

      {/* Director & Starring Cast */}
      <div className="space-y-1 text-zinc-300">
        {info.director && (
          <p className="flex items-start gap-1.5">
            <Film className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span>
              <span className="text-zinc-500">Director:</span> {info.director}
            </span>
          </p>
        )}
        {info.cast.length > 0 && (
          <p className="flex items-start gap-1.5">
            <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span>
              <span className="text-zinc-500">Starring:</span> {info.cast.join(', ')}
            </span>
          </p>
        )}
      </div>
    </div>
  )
}

export function MovieInfoModal({ movie, onClose }) {
  if (!movie) return null
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          {movie.poster_path && (
            <img
              src={getPosterUrl(movie.poster_path, 'w185')}
              alt={movie.title}
              className="h-24 w-16 shrink-0 rounded-xl object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold leading-tight text-white">{movie.title}</h3>
            <p className="text-xs text-zinc-400">{movie.release_year}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <MovieInfoPanel tmdbId={movie.tmdb_id} />
      </div>
    </div>
  )
}