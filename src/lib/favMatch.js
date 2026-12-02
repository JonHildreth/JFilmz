import { useEffect, useState } from 'react'

const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY
const creditsCache = new Map()

export async function fetchCreditsBrief(tmdbId) {
  if (!tmdbId) return { director: null, castList: [] }
  if (creditsCache.has(tmdbId)) return creditsCache.get(tmdbId)

  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${tmdbId}/credits?api_key=${TMDB_KEY}`
  )
  if (!res.ok) return { director: null, castList: [] }
  const data = await res.json()

  const director = data.crew?.find((c) => c.job === 'Director')?.name || null
  const castList = (data.cast || []).slice(0, 8).map((c) => c.name)

  const result = { director, castList }
  creditsCache.set(tmdbId, result)
  return result
}

export function computeFavMatches(director, castList, profiles) {
  if (!profiles?.length) return []
  const dirLower = director?.toLowerCase().trim()
  const castLower = (castList || []).map((c) => c.toLowerCase().trim())

  const matches = []
  for (const p of profiles) {
    const favDir = p.favorite_director?.toLowerCase().trim()
    const favAct = p.favorite_actor?.toLowerCase().trim()

    if (favDir && dirLower && dirLower === favDir) {
      matches.push({ username: p.username, person: p.favorite_director })
    }
    if (favAct && castLower.includes(favAct)) {
      matches.push({ username: p.username, person: p.favorite_actor })
    }
  }
  return matches
}

export function useFavMatch(movie, profiles) {
  const tmdbId = movie?.tmdb_id || movie?.id
  const savedDirector = movie?.director
  const savedCast = movie?.cast_names

  const [fetchedCredits, setFetchedCredits] = useState(null)

  useEffect(() => {
    let active = true
    if (!tmdbId || savedDirector || savedCast) return

    fetchCreditsBrief(tmdbId).then((res) => {
      if (active) setFetchedCredits(res)
    })

    return () => {
      active = false
    }
  }, [tmdbId, savedDirector, savedCast])

  if (!movie) return []

  const director = savedDirector ?? fetchedCredits?.director ?? null
  const castList = savedCast
    ? savedCast.split(',').map((s) => s.trim())
    : fetchedCredits?.castList ?? []

  return computeFavMatches(director, castList, profiles)
}