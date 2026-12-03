import { useEffect, useState } from 'react'
import { Search, X, Film, Sparkles } from 'lucide-react'
import { searchMovies, getPosterUrl } from '../lib/tmdb'
import { useFavMatch } from '../lib/favMatch'
import { useLang } from '../lib/i18n'

function SearchResultRow({ movie, profiles, onSelect }) {
  const favMatches = useFavMatch({ tmdb_id: movie.id }, profiles)
  const hasFav = favMatches.length > 0
  const poster = getPosterUrl(movie.poster_path, 'w185')
  const year = movie.release_date?.slice(0, 4) || '—'

  return (
    <button
      onClick={() => onSelect(movie)}
      className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
        hasFav
          ? 'animate-fav-glow bg-amber-500/5'
          : 'border-zinc-800/80 bg-zinc-900/70 hover:border-red-500/50 hover:bg-zinc-900'
      }`}
    >
      {poster ? (
        <img src={poster} alt={movie.title} className="h-16 w-11 shrink-0 rounded-lg object-cover" />
      ) : (
        <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
          <Film className="h-5 w-5 text-zinc-500" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-white">{movie.title}</p>
        <p className="text-xs text-zinc-400">{year}</p>
        {hasFav ? (
          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
            <Sparkles className="h-3 w-3" />
            {favMatches.map((m) => `${m.username}'s Fav: ${m.person}`).join(' • ')}
          </p>
        ) : (
          movie.overview && (
            <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">{movie.overview}</p>
          )
        )}
      </div>
    </button>
  )
}

export default function MovieSearchModal({
  isOpen,
  onClose,
  onSelect,
  title = 'Search Movie',
  profiles = [],
}) {
  const { lang, t } = useLang()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
    }
  }, [isOpen])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setResults([])
        return
      }
      setLoading(true)
      try {
        const movies = await searchMovies(query, lang)
        setResults(movies.slice(0, 8))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [query, lang])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-lg items-center gap-3 border-b border-zinc-800 p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={title}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 pl-9 pr-3 text-base text-white outline-none focus:border-red-500"
          />
        </div>
        <button onClick={onClose} className="rounded-xl bg-zinc-800 p-2.5 text-zinc-300 hover:bg-zinc-700">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-auto w-full max-w-lg flex-1 overflow-y-auto p-4">
        {loading && <p className="py-8 text-center text-sm text-zinc-400">{t.searchingTmdb}</p>}
        {!loading && query && results.length === 0 && (
          <p className="py-8 text-center text-sm text-zinc-400">{t.noMoviesFound}</p>
        )}
        <div className="space-y-2.5">
          {results.map((movie) => (
            <SearchResultRow
              key={movie.id}
              movie={movie}
              profiles={profiles}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </div>
  )
}