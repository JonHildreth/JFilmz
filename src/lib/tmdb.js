const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY
const MDBLIST_KEY = import.meta.env.VITE_MDBLIST_API_KEY

const detailsCache = new Map()

function getRegionCode() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    if (tz.startsWith('Asia/Jakarta') || tz.startsWith('Asia/Makassar') || tz.startsWith('Asia/Jayapura')) {
      return 'ID'
    }
  } catch {
    // ignore
  }
  return 'US'
}

export async function searchMovies(query, lang = 'en') {
  if (!query.trim()) return []
  const langParam = lang === 'id' ? '&language=id-ID' : ''
  const res = await fetch(
    `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(query)}&include_adult=false${langParam}`
  )
  if (!res.ok) throw new Error('Failed to search TMDB')
  const data = await res.json()
  return (data.results || []).slice(0, 12)
}

export function getPosterUrl(path, size = 'w500') {
  if (!path) return null
  return `https://image.tmdb.org/t/p/${size}${path}`
}

export async function getMovieFullInfo(tmdbId, lang = 'en') {
  if (!tmdbId) return null
  const cacheKey = `${tmdbId}-${lang}`
  if (detailsCache.has(cacheKey)) return detailsCache.get(cacheKey)

  const langParam = lang === 'id' ? '&language=id-ID' : ''
  const tmdbRes = await fetch(
    `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${TMDB_KEY}&append_to_response=credits,watch/providers${langParam}`
  )
  if (!tmdbRes.ok) throw new Error('Failed to load movie details')
  const tmdb = await tmdbRes.json()

  // Fallback to English synopsis if TMDB doesn't have an Indonesian one for this film
  let overview = tmdb.overview || ''
  if (lang === 'id' && !overview) {
    try {
      const enRes = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${TMDB_KEY}`)
      const enData = await enRes.json()
      overview = enData.overview || ''
    } catch {
      // ignore
    }
  }

  const genres = (tmdb.genres || []).map((g) => g.name)
  const director =
    tmdb.credits?.crew?.find((c) => c.job === 'Director')?.name || null
  const cast = (tmdb.credits?.cast || []).slice(0, 4).map((c) => c.name)
  const runtime = tmdb.runtime || null
  const tmdbScore = tmdb.vote_average ? tmdb.vote_average.toFixed(1) : null

  const region = getRegionCode()
  const providerResults = tmdb['watch/providers']?.results || {}
  const regional = providerResults[region] || providerResults.US || {}
  const providers = (regional.flatrate || []).slice(0, 5).map((p) => ({
    id: p.provider_id,
    name: p.provider_name,
    logo: getPosterUrl(p.logo_path, 'w92'),
  }))

  let imdbScore = null
  let rtScore = null
  let popcornScore = null
  let ratingsError = null

  if (!MDBLIST_KEY) {
    ratingsError = 'Add VITE_MDBLIST_API_KEY to .env.local'
  } else {
    try {
      const mdbRes = await fetch(
        `/api/mdblist/tmdb/movie/${tmdbId}?apikey=${MDBLIST_KEY}`
      )
      const mdb = await mdbRes.json()
      if (mdb.error) {
        ratingsError = mdb.error
      } else if (Array.isArray(mdb.ratings)) {
        const imdb = mdb.ratings.find((r) => r.source === 'imdb')
        const rt = mdb.ratings.find((r) => r.source === 'tomatoes')
        const popcorn = mdb.ratings.find((r) => r.source === 'popcorn')

        if (imdb?.value) imdbScore = imdb.value
        if (rt?.value != null) rtScore = `${rt.value}%`
        if (popcorn?.value != null) popcornScore = `${popcorn.value}%`
      }
    } catch (err) {
      ratingsError = err.message
    }
  }

  const info = {
    title: tmdb.title,
    year: tmdb.release_date?.slice(0, 4) || '',
    overview,
    poster_path: tmdb.poster_path,
    genres,
    director,
    cast,
    runtime,
    providers,
    imdbScore,
    rtScore,
    popcornScore,
    tmdbScore,
    ratingsError,
  }

  detailsCache.set(cacheKey, info)
  return info
}

export async function searchPeople(query, preferDepartment = null) {
  if (!query.trim()) return []
  const res = await fetch(
    `https://api.themoviedb.org/3/search/person?api_key=${TMDB_KEY}&query=${encodeURIComponent(query)}&include_adult=false`
  )
  if (!res.ok) throw new Error('Failed to search TMDB people')
  const data = await res.json()
  let list = data.results || []
  if (preferDepartment) {
    list = [...list].sort((a, b) => {
      const aMatch = a.known_for_department === preferDepartment ? 1 : 0
      const bMatch = b.known_for_department === preferDepartment ? 1 : 0
      return bMatch - aMatch
    })
  }
  return list.slice(0, 10)
}