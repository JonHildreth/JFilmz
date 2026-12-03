import { useEffect, useState } from 'react'
import { Plus, ThumbsUp, Crown, Trash2, Film, Clock, Users, Sparkles, MessageCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getPosterUrl } from '../lib/tmdb'
import { fetchCreditsBrief, useFavMatch } from '../lib/favMatch'
import { useLang } from '../lib/i18n'
import MovieSearchModal from '../components/MovieSearchModal'
import { MovieInfoButton, MovieInfoPanel } from '../components/MovieInfo'
import CommentsModal from '../components/CommentsModal'

function NomineeCard({
  movie,
  movieVotes,
  commentCount,
  hasVoted,
  isLeader,
  isExpanded,
  canDelete,
  user,
  profiles,
  getUsername,
  onToggleVote,
  onToggleExpand,
  onOpenComments,
  onDelete,
}) {
  const { t } = useLang()
  const favMatches = useFavMatch(movie, profiles)
  const hasFav = favMatches.length > 0

  return (
    <div
      className={`rounded-2xl border p-3 transition ${
        hasFav
          ? 'animate-fav-glow bg-amber-500/5'
          : isLeader
            ? 'border-red-500/45 bg-red-950/20'
            : 'border-zinc-800 bg-zinc-900/70'
      }`}
    >
      {hasFav && (
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          <Sparkles className="h-3 w-3" />
          {favMatches.map((m) => `${m.username}'s Fav: ${m.person}`).join(' • ')}
        </div>
      )}

      <div className="flex gap-3">
        {movie.poster_path ? (
          <img
            src={getPosterUrl(movie.poster_path, 'w185')}
            alt={movie.title}
            className="h-24 w-16 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-xl bg-zinc-800">
            <Film className="h-5 w-5 text-zinc-600" />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate font-bold text-white">{movie.title}</h3>
              {isLeader && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
                  <Crown className="h-3 w-3" /> {t.leading}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400">
              {movie.release_year} • {t.nominatedBy} {getUsername(movie.picked_by)}
            </p>
            {movieVotes.length > 0 && (
              <p className="mt-1 truncate text-[11px] text-zinc-500">
                {t.votesLabel} {movieVotes.map((v) => getUsername(v.user_id)).join(', ')}
              </p>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              disabled={!user}
              onClick={onToggleVote}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                hasVoted
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-60'
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              {movieVotes.length}
            </button>

            <MovieInfoButton expanded={isExpanded} onToggle={onToggleExpand} />

            <button
              type="button"
              onClick={onOpenComments}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2 py-1 text-[11px] font-semibold text-zinc-400 hover:border-zinc-700 hover:text-white"
            >
              <MessageCircle className="h-3 w-3" />
              {commentCount > 0 ? commentCount : t.chat}
            </button>

            {canDelete && (
              <button
                onClick={onDelete}
                className="ml-auto rounded-xl p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {isExpanded && <MovieInfoPanel tmdbId={movie.tmdb_id} />}
    </div>
  )
}

export default function VotingPage({
  candidates,
  votes,
  comments = [],
  clubSettings,
  currentWatch,
  user,
  profiles,
  onRefresh,
}) {
  const { lang, t } = useLang()
  const [searchOpen, setSearchOpen] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [commentTarget, setCommentTarget] = useState(null)
  const [timerOpen, setTimerOpen] = useState(false)
  const [hours, setHours] = useState('48')
  const [watchDays, setWatchDays] = useState(String(clubSettings?.next_watch_days || 7))
  const [timeLeftText, setTimeLeftText] = useState('')

  const myProfile = profiles.find((p) => p.id === user?.id)
  const isAdmin = Boolean(myProfile?.is_admin)
  const getProfile = (uid) => profiles.find((p) => p.id === uid)
  const getUsername = (uid) => getProfile(uid)?.username || 'Member'
  const dateLocale = lang === 'id' ? 'id-ID' : 'en-US'

  const uniqueVoters = new Set(votes.map((v) => v.user_id)).size
  const watchStillActive =
    currentWatch?.due_date &&
    new Date(currentWatch.due_date + 'T23:59:59') >= new Date()

  useEffect(() => {
    function updateCountdown() {
      if (!clubSettings?.vote_ends_at) {
        setTimeLeftText('')
        return
      }
      const ms = new Date(clubSettings.vote_ends_at).getTime() - Date.now()
      if (ms <= 0) {
        setTimeLeftText('...')
        supabase.rpc('resolve_vote_if_ready').then(({ data }) => {
          if (data) onRefresh()
        })
        return
      }
      const hrs = Math.floor(ms / (1000 * 60 * 60))
      const mins = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
      if (hrs >= 24) {
        const d = Math.floor(hrs / 24)
        setTimeLeftText(`${d}d ${hrs % 24}h`)
      } else {
        setTimeLeftText(`${hrs}h ${mins}m`)
      }
    }

    updateCountdown()
    const id = setInterval(updateCountdown, 30000)
    return () => clearInterval(id)
  }, [clubSettings?.vote_ends_at, onRefresh])

  const sortedCandidates = [...candidates].sort((a, b) => {
    const aVotes = votes.filter((v) => v.club_movie_id === a.id).length
    const bVotes = votes.filter((v) => v.club_movie_id === b.id).length
    return bVotes - aVotes
  })

  async function handleNominate(movie) {
    setSearchOpen(false)
    if (!user) return
    const credits = await fetchCreditsBrief(movie.id)
    await supabase.from('club_movies').insert({
      tmdb_id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_year: movie.release_date?.slice(0, 4) || '',
      overview: movie.overview || '',
      director: credits.director,
      cast_names: credits.castList.join(', '),
      status: 'voting',
      picked_by: user.id,
      won_nomination: false,
    })
    await onRefresh()
  }

  async function toggleVote(movieId) {
    if (!user) return
    const existingForThis = votes.find((v) => v.club_movie_id === movieId && v.user_id === user.id)

    if (existingForThis) {
      await supabase.from('votes').delete().eq('id', existingForThis.id)
    } else {
      await supabase.from('votes').delete().eq('user_id', user.id)
      await supabase.from('votes').insert({ club_movie_id: movieId, user_id: user.id })
    }

    await supabase.rpc('resolve_vote_if_ready')
    await onRefresh()
  }

  async function handleDelete(movieId) {
    if (!user) return
    await supabase.from('club_movies').delete().eq('id', movieId)
    await onRefresh()
  }

  async function handleSaveTimer(e) {
    e.preventDefault()
    const endIso = new Date(Date.now() + Number(hours) * 60 * 60 * 1000).toISOString()
    await supabase
      .from('club_settings')
      .update({ vote_ends_at: endIso, next_watch_days: Number(watchDays) || 7 })
      .eq('id', 1)
    setTimerOpen(false)
    await onRefresh()
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red-400">{t.clubBallot}</p>
          <h1 className="font-cinema text-2xl font-bold tracking-wide text-white">{t.nextWatchVote}</h1>
        </div>
        {user && (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-red-500 to-red-700 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-red-950/50 hover:from-red-400 hover:to-red-600"
          >
            <Plus className="h-4 w-4" />
            {t.nominate}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
            <Users className="h-3.5 w-3.5 text-red-400" />
            {uniqueVoters} / {profiles.length} {t.voted}
          </span>
          {timeLeftText && (
            <span className="inline-flex items-center gap-1 text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-red-400" />
              {timeLeftText}
            </span>
          )}
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setTimerOpen(true)}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
          >
            {clubSettings?.vote_ends_at ? t.editTimer : t.setTimer}
          </button>
        )}
      </div>

      {watchStillActive && (
        <div className="flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/50 px-3.5 py-2.5 text-xs text-zinc-300">
          <Clock className="h-3.5 w-3.5 shrink-0 text-red-400" />
          <span>
            {t.votingOpenPrefix} <strong>{currentWatch.title}</strong> {t.finishesOn}{' '}
            <strong>
              {new Date(currentWatch.due_date + 'T00:00:00').toLocaleDateString(dateLocale, {
                month: 'short',
                day: 'numeric',
              })}
            </strong>{' '}
            {t.switchAnytime}
          </span>
        </div>
      )}

      {sortedCandidates.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center">
          <p className="font-semibold text-zinc-300">{t.noNominees}</p>
          <p className="mt-1 text-xs text-zinc-500">{t.noNomineesHint}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedCandidates.map((movie, idx) => {
            const movieVotes = votes.filter((v) => v.club_movie_id === movie.id)
            const commentCount = comments.filter((c) => c.club_movie_id === movie.id).length
            const hasVoted = user && movieVotes.some((v) => v.user_id === user.id)
            const isLeader = idx === 0 && movieVotes.length > 0
            const canDelete = user && (user.id === movie.picked_by || isAdmin)

            return (
              <NomineeCard
                key={movie.id}
                movie={movie}
                movieVotes={movieVotes}
                commentCount={commentCount}
                hasVoted={hasVoted}
                isLeader={isLeader}
                isExpanded={expandedId === movie.id}
                canDelete={canDelete}
                user={user}
                profiles={profiles}
                getUsername={getUsername}
                onToggleVote={() => toggleVote(movie.id)}
                onToggleExpand={() => setExpandedId(expandedId === movie.id ? null : movie.id)}
                onOpenComments={() =>
                  setCommentTarget({
                    type: 'nominee',
                    id: movie.id,
                    title: movie.title,
                    authorProfile: getProfile(movie.picked_by),
                    rating: null,
                    reviewText: null,
                  })
                }
                onDelete={() => handleDelete(movie.id)}
              />
            )
          })}
        </div>
      )}

      <MovieSearchModal
        profiles={profiles}
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={t.nominateMovieTitle}
        onSelect={handleNominate}
      />

      <CommentsModal
        target={commentTarget}
        comments={comments}
        profiles={profiles}
        user={user}
        onClose={() => setCommentTarget(null)}
        onRefresh={onRefresh}
      />

      {timerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveTimer} className="w-full max-w-sm rounded-2xl border border-red-950/60 bg-zinc-900 p-5">
            <h3 className="text-lg font-bold text-white">{t.voteSettings}</h3>
            <p className="mt-1 text-xs text-zinc-400">{t.voteSettingsDesc}</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-zinc-400">{t.voteClosesIn}</label>
                <select
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-[#070709] px-3 py-2.5 text-base text-white"
                >
                  <option value="12">12 {t.hoursLabel}</option>
                  <option value="24">24 {t.hoursLabel}</option>
                  <option value="48">48 {t.hoursLabel} (2 {t.daysLabel})</option>
                  <option value="72">72 {t.hoursLabel} (3 {t.daysLabel})</option>
                  <option value="168">7 {t.daysLabel}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-400">{t.daysToWatch}</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={watchDays}
                  onChange={(e) => setWatchDays(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-[#070709] px-3 py-2.5 text-base text-white"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setTimerOpen(false)}
                className="flex-1 rounded-xl bg-zinc-800 py-2.5 text-xs font-semibold text-zinc-300"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-gradient-to-b from-red-500 to-red-700 py-2.5 text-xs font-bold text-white"
              >
                {t.startTimer}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}