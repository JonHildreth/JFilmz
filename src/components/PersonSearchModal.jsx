import { useEffect, useState } from 'react'
import { Search, X, User } from 'lucide-react'
import { searchPeople, getPosterUrl } from '../lib/tmdb'
import { useLang } from '../lib/i18n'

export default function PersonSearchModal({
  isOpen,
  onClose,
  onSelect,
  onClear,
  title = 'Search person...',
  preferDepartment = null,
  hasExisting = false,
}) {
  const { t } = useLang()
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
        const people = await searchPeople(query, preferDepartment)
        setResults(people)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query, preferDepartment])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-lg items-center gap-2 border-b border-zinc-800 p-4">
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
        {hasExisting && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-400 hover:text-rose-400"
          >
            {t.clear}
          </button>
        )}
        <button onClick={onClose} className="rounded-xl bg-zinc-800 p-2.5 text-zinc-300 hover:bg-zinc-700">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-auto w-full max-w-lg flex-1 overflow-y-auto p-4">
        {loading && <p className="py-8 text-center text-sm text-zinc-400">{t.searchingTmdb}</p>}
        {!loading && query && results.length === 0 && (
          <p className="py-8 text-center text-sm text-zinc-400">{t.noPeopleFound}</p>
        )}
        <div className="space-y-2.5">
          {results.map((person) => {
            const photo = getPosterUrl(person.profile_path, 'w185')
            const knownFor = (person.known_for || [])
              .map((k) => k.title || k.name)
              .filter(Boolean)
              .slice(0, 2)
              .join(', ')

            return (
              <button
                key={person.id}
                type="button"
                onClick={() => onSelect(person)}
                className="flex w-full items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/70 p-2.5 text-left transition hover:border-zinc-600 hover:bg-zinc-900"
              >
                {photo ? (
                  <img src={photo} alt={person.name} className="h-14 w-14 shrink-0 rounded-full object-cover" />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-zinc-800">
                    <User className="h-5 w-5 text-zinc-500" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{person.name}</p>
                  <p className="text-xs text-zinc-400">{person.known_for_department || 'Film'}</p>
                  {knownFor && (
                    <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                      {t.knownFor} {knownFor}
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}