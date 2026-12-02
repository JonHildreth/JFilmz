import { useState } from 'react'
import { Calendar, Star, Film, Clock, MessageCircle, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getPosterUrl } from '../lib/tmdb'
import { useFavMatch } from '../lib/favMatch'
import { RatingSliders, RatingBreakdown, calcOverall } from '../components/RatingSliders'
import { MovieInfoButton, MovieInfoPanel, MovieInfoModal } from '../components/MovieInfo'
import UserAvatar from '../components/UserAvatar'
import CommentsModal from '../components/CommentsModal'

const DEFAULT_SCORES = { plot: 8, acting: 8, visuals: 8, character: 8 }

export default function LandingPage({ currentWatch, pastWatches, reviews, comments, user, profiles, onRefresh }) {
  const [rateOpen, setRateOpen] = useState(false)
  const [scores, setScores] = useState(DEFAULT_SCORES)
  const [myNotes, setMyNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [infoExpanded, setInfoExpanded] = useState(false)
  const [modalMovie, setModalMovie] = useState(null)
  const [commentTarget, setCommentTarget] = useState(null)

  const favMatches = useFavMatch(currentWatch, profiles)
  const getProfile = (uid) => profiles.find((p) => p.id === uid)
  const getUsername = (uid) => getProfile(uid)?.username || 'Member'

  function getDaysLeft(dateStr) {
    if (!dateStr) return null
    const diff = Math.ceil((new Date(dateStr + 'T23:59:59') - new Date()) / (1000 * 60 * 60 * 24))
    if (diff < 0) return 'Overdue'
    if (diff === 0) return 'Due today!'
    if (diff === 1) return '1 day left'
    return `${diff} days left`
  }

  async function handleSaveReview(e) {
    e.preventDefault()
    if (!currentWatch || !user) return
    setSaving(true)
    try {
      const overall = calcOverall(scores)
      const { error } = await supabase.from('reviews').upsert(
        {
          club_movie_id: currentWatch.id,
          user_id: user.id,
          rating: overall,
          rating_plot: scores.plot,
          rating_acting: scores.acting,
          rating_visuals: scores.visuals,
          rating_character: scores.character,
          notes: myNotes.trim(),
        },
        { onConflict: 'club_movie_id,user_id' }
      )
      if (error) throw error
      setRateOpen(false)
      await onRefresh()
    } finally {
      setSaving(false)
    }
  }

  const currentReviews = currentWatch
    ? reviews.filter((r) => r.club_movie_id === currentWatch.id)
    : []

  const clubAvg =
    currentReviews.length > 0
      ? (currentReviews.reduce((sum, r) => sum + Number(r.rating), 0) / currentReviews.length).toFixed(1)
      : null

  return (
    <div className="relative space-y-6 pb-8">
      {/* Subtle Breathing Cinema Spotlight Background */}
      <div className="pointer-events-none absolute -top-10 left-1/2 -z-0 h-64 w-72 -translate-x-1/2 rounded-full bg-red-600/15 blur-3xl animate-cinema-breathe" />

      <div className="relative z-10">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-red-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
          </span>
          Now Playing
        </p>
        <h1 className="font-cinema text-2xl font-bold tracking-wide text-white">Current Watch</h1>
      </div>

      {currentWatch ? (
        <div
          className={`relative z-10 overflow-hidden rounded-3xl border bg-gradient-to-b from-[#140b0e] to-[#070709] shadow-2xl ${
            favMatches.length > 0 ? 'animate-fav-glow' : 'border-red-950/50 shadow-red-950/20'
          }`}
        >
          <div className="p-4">
            {favMatches.length > 0 && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                <Sparkles className="h-3 w-3" />
                {favMatches.map((m) => `${m.username}'s Fav: ${m.person}`).join(' • ')}
              </div>
            )}

            <div className="flex gap-4">
              {currentWatch.poster_path ? (
                <img
                  src={getPosterUrl(currentWatch.poster_path, 'w342')}
                  alt={currentWatch.title}
                  className="h-44 w-28 shrink-0 rounded-2xl border border-white/10 object-cover shadow-lg"
                />
              ) : (
                <div className="flex h-44 w-28 shrink-0 items-center justify-center rounded-2xl bg-zinc-900">
                  <Film className="h-8 w-8 text-zinc-700" />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between py-1">
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    {currentWatch.due_date && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/35 bg-red-600/15 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                        <Calendar className="h-3 w-3" />
                        Due {new Date(currentWatch.due_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    {currentWatch.due_date && (
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                        <Clock className="h-3 w-3" />
                        {getDaysLeft(currentWatch.due_date)}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold leading-tight text-white">{currentWatch.title}</h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {currentWatch.release_year} • Won by {getUsername(currentWatch.picked_by)}
                    {clubAvg && <span className="ml-2 font-bold text-red-400">★ {clubAvg} Club Avg</span>}
                  </p>
                  {currentWatch.overview && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {currentWatch.overview}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {user && (
                    <button
                      onClick={() => {
                        const existing = currentReviews.find((r) => r.user_id === user.id)
                        if (existing) {
                          setScores({
                            plot: existing.rating_plot ?? existing.rating ?? 8,
                            acting: existing.rating_acting ?? existing.rating ?? 8,
                            visuals: existing.rating_visuals ?? existing.rating ?? 8,
                            character: existing.rating_character ?? existing.rating ?? 8,
                          })
                          setMyNotes(existing.notes || '')
                        } else {
                          setScores(DEFAULT_SCORES)
                          setMyNotes('')
                        }
                        setRateOpen(true)
                      }}
                      className="flex-1 rounded-xl bg-gradient-to-b from-red-500 to-red-700 py-2 text-xs font-bold text-white shadow-lg shadow-red-950/50 transition hover:from-red-400 hover:to-red-600"
                    >
                      {currentReviews.some((r) => r.user_id === user.id) ? 'Edit My Rating' : 'Rate & Review'}
                    </button>
                  )}
                  <MovieInfoButton
                    expanded={infoExpanded}
                    onToggle={() => setInfoExpanded(!infoExpanded)}
                  />
                </div>
              </div>
            </div>

            {infoExpanded && <MovieInfoPanel tmdbId={currentWatch.tmdb_id} />}
          </div>

          {currentReviews.length > 0 && (
            <div className="border-t border-red-950/40 bg-[#070709]/70 p-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Club Check-Ins ({currentReviews.length})
              </p>
              <div className="space-y-2.5">
                {currentReviews.map((rev) => {
                  const author = getProfile(rev.user_id)
                  const commentCount = comments.filter((c) => c.club_review_id === rev.id).length
                  return (
                    <div key={rev.id} className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <UserAvatar profile={author} size="xs" />
                          <span className="text-sm font-semibold text-white">{author?.username || 'Member'}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-600/15 px-2 py-0.5 text-xs font-bold text-red-300">
                          <Star className="h-3 w-3 fill-red-400 text-red-400" />
                          {rev.rating}/10
                        </span>
                      </div>
                      <RatingBreakdown item={rev} />
                      {rev.notes && <p className="mt-2 text-xs text-zinc-300">{rev.notes}</p>}
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCommentTarget({
                              type: 'club',
                              id: rev.id,
                              title: currentWatch.title,
                              authorProfile: author,
                              rating: rev.rating,
                              reviewText: rev.notes,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2 py-0.5 text-[11px] text-zinc-400 hover:border-zinc-700 hover:text-white"
                        >
                          <MessageCircle className="h-3 w-3" />
                          {commentCount > 0 ? commentCount : 'Comment'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="relative z-10 rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center">
          <Film className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
          <p className="font-semibold text-zinc-300">No Current Watch yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Head to the <span className="font-semibold text-red-400">Vote</span> tab—the winning movie automatically lands here once everyone votes or the timer ends!
          </p>
        </div>
      )}

      {pastWatches.length > 0 && (
        <div className="relative z-10">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Past Club Watches <span className="text-[11px] font-normal text-zinc-600">(tap for info)</span>
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {pastWatches.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModalMovie(m)}
                className="space-y-1 text-left transition hover:opacity-85"
              >
                {m.poster_path ? (
                  <img
                    src={getPosterUrl(m.poster_path, 'w342')}
                    alt={m.title}
                    className="aspect-[2/3] w-full rounded-xl border border-zinc-800 object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] items-center justify-center rounded-xl bg-zinc-900">
                    <Film className="h-6 w-6 text-zinc-700" />
                  </div>
                )}
                <p className="truncate text-xs font-medium text-zinc-200">{m.title}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <MovieInfoModal movie={modalMovie} onClose={() => setModalMovie(null)} />

      <CommentsModal
        target={commentTarget}
        comments={comments}
        profiles={profiles}
        user={user}
        onClose={() => setCommentTarget(null)}
        onRefresh={onRefresh}
      />

      {rateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveReview} className="w-full max-w-sm rounded-2xl border border-red-950/60 bg-zinc-900 p-5">
            <h3 className="mb-3 text-lg font-bold text-white">Rate {currentWatch?.title}</h3>

            <RatingSliders scores={scores} onChange={setScores} />

            <textarea
              rows={3}
              value={myNotes}
              onChange={(e) => setMyNotes(e.target.value)}
              placeholder="Write your quick thoughts or hot take..."
              className="mt-4 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-base text-white outline-none focus:border-red-500"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setRateOpen(false)}
                className="flex-1 rounded-xl bg-zinc-800 py-2.5 text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-gradient-to-b from-red-500 to-red-700 py-2.5 text-xs font-bold text-white"
              >
                {saving ? 'Saving...' : 'Save Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}