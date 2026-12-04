import { useState } from 'react'
import {
  Palette,
  Plus,
  Star,
  Trash2,
  Film,
  Trophy,
  ChevronDown,
  ChevronUp,
  Pencil,
  User,
  Image as ImageIcon,
  MessageCircle,
  Smile,
  Sparkles,
  Award,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getPosterUrl } from '../lib/tmdb'
import { fetchCreditsBrief, useFavMatch } from '../lib/favMatch'
import { COLOR_THEMES, FONT_STYLES, resolveMediaUrl } from '../lib/themes'
import { computeUserBadges, getEquippedBadge } from '../lib/badges'
import { useLang, LangToggle } from '../lib/i18n'
import MovieSearchModal from '../components/MovieSearchModal'
import PersonSearchModal from '../components/PersonSearchModal'
import { RatingSliders, RatingBreakdown, calcOverall } from '../components/RatingSliders'
import { MovieInfoButton, MovieInfoPanel, MovieInfoModal } from '../components/MovieInfo'
import UserAvatar from '../components/UserAvatar'
import CommentsModal from '../components/CommentsModal'
import MemberPickerModal from '../components/MemberPickerModal'
import MediaPickerModal from '../components/MediaPickerModal'
import BadgesModal from '../components/BadgesModal'

const DEFAULT_SCORES = { plot: 5, acting: 5, visuals: 5, character: 5 }

function PosterThumbCard({ item, profiles, commentCount, onOpen }) {
  const favMatches = useFavMatch(item, profiles)
  const hasFav = favMatches.length > 0

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex flex-col text-left transition active:scale-[0.97]"
    >
      <div
        className={`relative aspect-[2/3] w-full overflow-hidden rounded-2xl border bg-zinc-900 shadow-lg transition ${
          hasFav ? 'animate-fav-glow' : 'border-zinc-800 group-hover:border-zinc-600'
        }`}
      >
        {item.poster_path ? (
          <img
            src={getPosterUrl(item.poster_path, 'w342')}
            alt={item.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film className="h-6 w-6 text-zinc-700" />
          </div>
        )}

        <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          {item.rating}
        </span>

        {hasFav && (
          <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-full border border-amber-400/40 bg-black/85 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 backdrop-blur-sm">
            <Sparkles className="h-2.5 w-2.5" />
          </span>
        )}

        {commentCount > 0 && (
          <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-full border border-white/10 bg-black/80 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-200 backdrop-blur-sm">
            <MessageCircle className="h-2.5 w-2.5" />
            {commentCount}
          </span>
        )}
      </div>

      <p className="mt-1 truncate text-[11px] font-semibold text-zinc-200">{item.title}</p>
    </button>
  )
}

function DiaryDetailModal({
  item,
  theme,
  profiles,
  activeProfile,
  isOwner,
  commentCount,
  onClose,
  onOpenComment,
  onEdit,
  onDelete,
}) {
  const { t } = useLang()
  const [infoExpanded, setInfoExpanded] = useState(false)
  const favMatches = useFavMatch(item, profiles)
  if (!item) return null

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-3xl border bg-zinc-900 p-4 shadow-2xl ${
          favMatches.length > 0 ? 'animate-fav-glow' : 'border-zinc-800'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-2">
          <div className="min-w-0">
            {favMatches.length > 0 && (
              <div className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                <Sparkles className="h-3 w-3" />
                {favMatches.map((m) => `${m.username}'s Fav: ${m.person}`).join(' • ')}
              </div>
            )}
            <h3 className="text-lg font-bold leading-tight text-white">{item.title}</h3>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-400">
              <span>{item.release_year}</span>
              {item.isClub && (
                <span className={`rounded-full border px-2 py-0.5 text-[10px] ${theme.badge}`}>
                  {t.clubWatch}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-1 flex gap-3">
          {item.poster_path ? (
            <img
              src={getPosterUrl(item.poster_path, 'w185')}
              alt={item.title}
              className="h-28 w-20 shrink-0 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-xl bg-zinc-800">
              <Film className="h-6 w-6 text-zinc-600" />
            </div>
          )}

          <div className="flex flex-1 flex-col justify-between">
            <div>
              <span className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-sm font-bold ${theme.badge}`}>
                <Star className="h-3.5 w-3.5 fill-current" />
                {item.rating} / 10
              </span>
              <RatingBreakdown item={item} />
            </div>
          </div>
        </div>

        {item.review && (
          <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs leading-relaxed text-zinc-200">
            “{item.review}”
            <span className="mt-1 block text-[10px] text-zinc-500">— {activeProfile.username}</span>
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {item.tmdb_id && (
            <MovieInfoButton
              expanded={infoExpanded}
              onToggle={() => setInfoExpanded(!infoExpanded)}
            />
          )}
          <button
            type="button"
            onClick={onOpenComment}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white"
          >
            <MessageCircle className="h-3 w-3" />
            {commentCount > 0 ? `${commentCount} ${t.commentsLabel}` : t.comment}
          </button>

          {isOwner && (
            <button
              onClick={onEdit}
              className="ml-auto inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:text-white"
            >
              <Pencil className="h-3 w-3" /> {t.edit}
            </button>
          )}
          {isOwner && !item.isClub && (
            <button
              onClick={onDelete}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-[11px] font-semibold text-zinc-400 hover:text-rose-400"
            >
              <Trash2 className="h-3 w-3" /> {t.remove}
            </button>
          )}
        </div>

        {infoExpanded && item.tmdb_id && <MovieInfoPanel tmdbId={item.tmdb_id} />}
      </div>
    </div>
  )
}

export default function ProfilePage({
  profiles,
  personalLogs,
  clubReviews,
  clubMovies,
  comments,
  forumPosts = [],
  forumComments = [],
  user,
  selectedId,
  onSelectProfile,
  onRefresh,
}) {
  const { lang, t } = useLang()
  const [memberPickerOpen, setMemberPickerOpen] = useState(false)
  const [mediaPickerMode, setMediaPickerMode] = useState(null)
  const [badgesOpen, setBadgesOpen] = useState(false)
  const [customizing, setCustomizing] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [savingName, setSavingName] = useState(false)

  const [profileTab, setProfileTab] = useState('ratings')
  const [sortBy, setSortBy] = useState('newest')
  const [detailId, setDetailId] = useState(null)
  const [infoModalMovie, setInfoModalMovie] = useState(null)

  const [movieSearchMode, setMovieSearchMode] = useState(null)
  const [pickedMovie, setPickedMovie] = useState(null)
  const [editingEntry, setEditingEntry] = useState(null)
  const [scores, setScores] = useState(DEFAULT_SCORES)
  const [review, setReview] = useState('')
  const [saving, setSaving] = useState(false)

  const [personPicker, setPersonPicker] = useState(null)
  const [commentTarget, setCommentTarget] = useState(null)

  const activeProfile = profiles.find((p) => p.id === selectedId) || profiles[0]
  const isOwner = user && activeProfile && user.id === activeProfile.id

  const theme = COLOR_THEMES[activeProfile?.accent_color] || COLOR_THEMES.rose
  const fontClass = (FONT_STYLES[activeProfile?.font_style] || FONT_STYLES.sans).className

  const userLogs = personalLogs.filter((l) => l.user_id === activeProfile?.id)
  const userClubReviews = clubReviews
    .filter((r) => r.user_id === activeProfile?.id)
    .map((r) => {
      const m = clubMovies.find((cm) => cm.id === r.club_movie_id)
      return {
        id: `club-${r.id}`,
        rawId: r.id,
        tmdb_id: m?.tmdb_id,
        title: m?.title || 'Club Watch',
        poster_path: m?.poster_path,
        release_year: m?.release_year,
        director: m?.director,
        cast_names: m?.cast_names,
        rating: r.rating,
        rating_plot: r.rating_plot,
        rating_acting: r.rating_acting,
        rating_visuals: r.rating_visuals,
        rating_character: r.rating_character,
        review: r.notes,
        isClub: true,
        created_at: r.created_at,
      }
    })

  const allEntries = [...userLogs, ...userClubReviews]

  const visibleEntries = [...allEntries].sort((a, b) => {
    if (sortBy === 'highest') return Number(b.rating) - Number(a.rating)
    if (sortBy === 'lowest') return Number(a.rating) - Number(b.rating)
    return new Date(b.created_at) - new Date(a.created_at)
  })

  const detailEntry = allEntries.find((e) => e.id === detailId) || null

  const nominationWins = clubMovies.filter(
    (m) => m.picked_by === activeProfile?.id && m.won_nomination
  ).length

  const badges = computeUserBadges({
    profile: activeProfile,
    userLogs,
    userClubReviews,
    voteWins: nominationWins,
    forumPosts,
    forumComments,
  })
  const unlockedBadges = badges.filter((b) => b.unlocked)
  const equippedBadge = getEquippedBadge(activeProfile?.equipped_title, lang)

  const topActors = Array.isArray(activeProfile?.top_5_actors)
    ? activeProfile.top_5_actors.slice(0, 5)
    : []
  const topMovies = Array.isArray(activeProfile?.top_5_movies)
    ? activeProfile.top_5_movies.slice(0, 5)
    : []

  const otherProfiles = profiles.filter((p) => p.id !== activeProfile?.id)

  async function updateProfileField(updates) {
    if (!isOwner) return
    await supabase.from('profiles').update(updates).eq('id', activeProfile.id)
    await onRefresh()
  }

  async function handleSelectTopActor(person, slot) {
    const next = [...topActors]
    const entry = {
      id: person.id,
      name: person.name,
      profile_path: person.profile_path || null,
    }
    const existingIdx = next.findIndex((a) => a.id === person.id)
    if (existingIdx !== -1 && existingIdx !== slot) {
      next.splice(existingIdx, 1)
      const insertAt = Math.min(slot, next.length)
      next.splice(insertAt, 0, entry)
    } else if (slot < next.length) {
      next[slot] = entry
    } else {
      next.push(entry)
    }
    await updateProfileField({ top_5_actors: next.slice(0, 5) })
  }

  async function handleMoveTopActor(idx, delta) {
    const target = idx + delta
    if (target < 0 || target >= topActors.length) return
    const next = [...topActors]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    await updateProfileField({ top_5_actors: next })
  }

  async function handleRemoveTopActor(idx) {
    const next = topActors.filter((_, i) => i !== idx)
    await updateProfileField({ top_5_actors: next })
  }

  async function handleSelectTopMovie(movie, slot) {
    const next = [...topMovies]
    const entry = {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path || null,
      release_year: movie.release_date?.slice(0, 4) || '',
    }
    const existingIdx = next.findIndex((m) => m.id === movie.id)
    if (existingIdx !== -1 && existingIdx !== slot) {
      next.splice(existingIdx, 1)
      const insertAt = Math.min(slot, next.length)
      next.splice(insertAt, 0, entry)
    } else if (slot < next.length) {
      next[slot] = entry
    } else {
      next.push(entry)
    }
    await updateProfileField({ top_5_movies: next.slice(0, 5) })
  }

  async function handleMoveTopMovie(idx, delta) {
    const target = idx + delta
    if (target < 0 || target >= topMovies.length) return
    const next = [...topMovies]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    await updateProfileField({ top_5_movies: next })
  }

  async function handleRemoveTopMovie(idx) {
    const next = topMovies.filter((_, i) => i !== idx)
    await updateProfileField({ top_5_movies: next })
  }

  function openEditModal(item) {
    if (!isOwner) return
    setPickedMovie(null)
    setEditingEntry(item)
    setScores({
      plot: item.rating_plot ?? item.rating ?? 5,
      acting: item.rating_acting ?? item.rating ?? 5,
      visuals: item.rating_visuals ?? item.rating ?? 5,
      character: item.rating_character ?? item.rating ?? 5,
    })
    setReview(item.review || '')
  }

  function closeReviewModal() {
    setPickedMovie(null)
    setEditingEntry(null)
    setReview('')
    setScores(DEFAULT_SCORES)
  }

  async function handleSaveReviewModal(e) {
    e.preventDefault()
    if (!isOwner) return
    setSaving(true)
    try {
      const overall = calcOverall(scores)

      if (editingEntry) {
        if (editingEntry.isClub) {
          const { error } = await supabase
            .from('reviews')
            .update({
              rating: overall,
              rating_plot: scores.plot,
              rating_acting: scores.acting,
              rating_visuals: scores.visuals,
              rating_character: scores.character,
              notes: review.trim(),
            })
            .eq('id', editingEntry.rawId)
          if (error) throw error
        } else {
          const { error } = await supabase
            .from('personal_logs')
            .update({
              rating: overall,
              rating_plot: scores.plot,
              rating_acting: scores.acting,
              rating_visuals: scores.visuals,
              rating_character: scores.character,
              review: review.trim(),
            })
            .eq('id', editingEntry.id)
          if (error) throw error
        }
      } else if (pickedMovie) {
        const credits = await fetchCreditsBrief(pickedMovie.id)
        const { error } = await supabase.from('personal_logs').insert({
          user_id: user.id,
          tmdb_id: pickedMovie.id,
          title: pickedMovie.title,
          poster_path: pickedMovie.poster_path,
          release_year: pickedMovie.release_date?.slice(0, 4) || '',
          director: credits.director,
          cast_names: credits.castList.join(', '),
          rating: overall,
          rating_plot: scores.plot,
          rating_acting: scores.acting,
          rating_visuals: scores.visuals,
          rating_character: scores.character,
          review: review.trim(),
        })
        if (error) throw error
      }

      closeReviewModal()
      await onRefresh()
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteLog(logId) {
    if (!isOwner) return
    setDetailId(null)
    await supabase.from('personal_logs').delete().eq('id', logId)
    await onRefresh()
  }

  if (!activeProfile) {
    return (
      <div className="py-12 text-center text-sm text-zinc-400">
        {t.noLoggedYet}
      </div>
    )
  }

  const activeBgSrc = resolveMediaUrl(activeProfile.bg_image_url, 'bg')
  const actorSlots = isOwner ? [0, 1, 2, 3, 4] : topActors.map((_, idx) => idx)
  const movieSlots = isOwner ? [0, 1, 2, 3, 4] : topMovies.map((_, idx) => idx)

  return (
    <div className={`space-y-4 pb-8 ${fontClass}`}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMemberPickerOpen(true)}
          className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border bg-[#0c0c0f]/90 px-3 py-2 text-left transition hover:bg-zinc-900 ${theme.border}`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <UserAvatar profile={activeProfile} size="xs" />
            <span className="truncate text-sm font-bold text-white">
              {activeProfile.username}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {otherProfiles.length > 0 && (
              <div className="flex -space-x-2">
                {otherProfiles.slice(0, 3).map((other) => (
                  <UserAvatar
                    key={other.id}
                    profile={other}
                    size="xs"
                    className="ring-2 ring-[#0c0c0f]"
                  />
                ))}
              </div>
            )}
            <span className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${theme.badge}`}>
              {t.switchBtn}
              <ChevronDown className="h-3 w-3" />
            </span>
          </div>
        </button>

        {isOwner && (
          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => {
                setNameDraft(activeProfile.username || '')
                setCustomizing(!customizing)
              }}
              className={`rounded-2xl border bg-[#0c0c0f]/90 p-2.5 text-zinc-200 transition hover:bg-zinc-800 ${
                customizing ? theme.border : 'border-zinc-800'
              }`}
              title={t.profileCustom}
            >
              <Palette className={`h-4 w-4 ${customizing ? theme.text : ''}`} />
            </button>
            <button
              onClick={() => setMovieSearchMode('diary')}
              className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${theme.button}`}
            >
              <Plus className="h-4 w-4" />
              {t.logBtn}
            </button>
          </div>
        )}
      </div>

      <div
        className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-5 shadow-2xl ${theme.border} ${theme.glow}`}
      >
        {activeBgSrc && (
          <img
            src={activeBgSrc}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 items-center gap-3.5">
              <UserAvatar profile={activeProfile} size="lg" className="ring-2 ring-white/75 shadow-xl" />
              <div className="min-w-0">
                <div className="inline-block max-w-full rounded-2xl border border-white/10 bg-black/65 px-3.5 py-2 backdrop-blur-md">
                  <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.text}`}>
                    {isOwner ? t.yourDiary : t.memberDiary}
                  </p>
                  <h1 className="truncate text-xl font-bold text-white sm:text-2xl">
                    {activeProfile.username}
                  </h1>
                  {equippedBadge && (
                    <p className={`mt-0.5 truncate text-[11px] font-bold italic ${theme.text}`}>
                      the {equippedBadge.label}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {equippedBadge?.image && (
              <button
                type="button"
                onClick={() => setBadgesOpen(true)}
                title={equippedBadge.label}
                className="shrink-0 transition hover:scale-105 active:scale-95"
              >
                <img
                  src={equippedBadge.image}
                  alt={equippedBadge.label}
                  className="h-14 w-14 rounded-full object-cover drop-shadow-[0_6px_14px_rgba(0,0,0,0.75)] sm:h-16 sm:w-16"
                />
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/60 p-3 text-center backdrop-blur-sm">
              <p className="inline-flex items-center justify-center gap-1.5 text-lg font-bold text-white">
                <Trophy className={`h-4 w-4 ${theme.text}`} />
                {nominationWins}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">{t.voteWins}</p>
            </div>

            <button
              type="button"
              onClick={() => setBadgesOpen(true)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/10 bg-black/60 p-3 text-center backdrop-blur-sm transition hover:border-white/25 hover:bg-black/75"
            >
              <div className="flex min-h-[28px] flex-wrap items-center justify-center gap-1">
                {unlockedBadges.length > 0 ? (
                  unlockedBadges.map((b) =>
                    b.image ? (
                      <img
                        key={b.id}
                        src={b.image}
                        alt={b.name[lang] || b.name.en}
                        title={b.name[lang] || b.name.en}
                        className="h-6 w-6 rounded-full object-cover ring-1 ring-white/25 shadow-sm"
                      />
                    ) : (
                      <Award key={b.id} className={`h-4 w-4 ${theme.text}`} />
                    )
                  )
                ) : (
                  <span className="text-sm font-bold text-zinc-500">—</span>
                )}
              </div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">{t.badgesLabel}</p>
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!isOwner}
              onClick={() => isOwner && setPersonPicker('director')}
              className={`rounded-2xl border border-white/10 bg-black/60 p-3 text-left backdrop-blur-sm transition ${
                isOwner ? 'hover:border-white/25 hover:bg-black/75' : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                  <Film className={`h-3 w-3 ${theme.text}`} />
                  {t.favDirector}
                </p>
                {isOwner && <Pencil className="h-3 w-3 text-zinc-500" />}
              </div>
              <p className="mt-1 truncate text-xs font-bold text-white">
                {activeProfile.favorite_director || (isOwner ? t.tapToSet : '—')}
              </p>
            </button>

            <button
              type="button"
              disabled={!isOwner}
              onClick={() => isOwner && setPersonPicker('actor')}
              className={`rounded-2xl border border-white/10 bg-black/60 p-3 text-left backdrop-blur-sm transition ${
                isOwner ? 'hover:border-white/25 hover:bg-black/75' : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                  <User className={`h-3 w-3 ${theme.text}`} />
                  {t.favActor}
                </p>
                {isOwner && <Pencil className="h-3 w-3 text-zinc-500" />}
              </div>
              <p className="mt-1 truncate text-xs font-bold text-white">
                {activeProfile.favorite_actor || (isOwner ? t.tapToSet : '—')}
              </p>
            </button>
          </div>

          {customizing && isOwner && (
            <div className="mt-4 space-y-3.5 rounded-2xl border border-zinc-800 bg-zinc-950/95 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.languageLabel}
                </p>
                <LangToggle />
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.displayName}
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="..."
                    className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-base text-white outline-none focus:border-zinc-600 sm:text-xs"
                  />
                  <button
                    type="button"
                    disabled={savingName || !nameDraft.trim() || nameDraft.trim() === activeProfile.username}
                    onClick={async () => {
                      setSavingName(true)
                      try {
                        const clean = nameDraft.trim()
                        await updateProfileField({ username: clean })
                        await supabase.auth.updateUser({ data: { username: clean } })
                      } finally {
                        setSavingName(false)
                      }
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${theme.button}`}
                  >
                    {savingName ? '...' : t.save}
                  </button>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.colorScheme}
                </p>
                <div className="flex gap-2.5">
                  {Object.entries(COLOR_THEMES).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => updateProfileField({ accent_color: key })}
                      className={`h-7 w-7 rounded-full transition ${val.swatch} ${
                        activeProfile.accent_color === key
                          ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-zinc-950'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      title={val.name}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.fontLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(FONT_STYLES).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => updateProfileField({ font_style: key })}
                      className={`rounded-xl border py-1.5 text-xs ${val.className} ${
                        activeProfile.font_style === key
                          ? `${theme.badge} font-bold`
                          : 'border-zinc-800 bg-zinc-900 text-zinc-400'
                      }`}
                    >
                      {val.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMediaPickerMode('avatar')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800"
                >
                  <Smile className={`h-4 w-4 ${theme.text}`} />
                  {t.changeAvatar}
                </button>
                <button
                  type="button"
                  onClick={() => setMediaPickerMode('bg')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800"
                >
                  <ImageIcon className={`h-4 w-4 ${theme.text}`} />
                  {t.backgroundBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3-Tab Switcher: Ratings | Top 5 Actors | Top 5 Movies */}
      <div className="grid grid-cols-3 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-1">
        {[
          { key: 'ratings', label: t.tabRatings },
          { key: 'actors', label: t.tabTopActors },
          { key: 'movies', label: t.tabTopMovies },
        ].map((tabItem) => (
          <button
            key={tabItem.key}
            type="button"
            onClick={() => setProfileTab(tabItem.key)}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              profileTab === tabItem.key
                ? theme.button
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* TAB 1: RATINGS */}
      {profileTab === 'ratings' && (
        <div className="space-y-3">
          {visibleEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              {t.noLoggedYet}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-3 border-b border-zinc-800/70 pb-2 text-[11px]">
                {[
                  { key: 'newest', label: t.newest },
                  { key: 'highest', label: t.topRated },
                  { key: 'lowest', label: t.lowestRated },
                ].map((opt, idx) => (
                  <div key={opt.key} className="flex items-center gap-3">
                    {idx > 0 && <span className="text-zinc-700">•</span>}
                    <button
                      type="button"
                      onClick={() => setSortBy(opt.key)}
                      className={`font-semibold transition ${
                        sortBy === opt.key
                          ? theme.text
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {visibleEntries.map((item) => {
                  const commentCount = comments.filter((c) =>
                    item.isClub ? c.club_review_id === item.rawId : c.personal_log_id === item.id
                  ).length

                  return (
                    <PosterThumbCard
                      key={item.id}
                      item={item}
                      profiles={profiles}
                      commentCount={commentCount}
                      onOpen={() => setDetailId(item.id)}
                    />
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: TOP 5 ACTORS */}
      {profileTab === 'actors' && (
        <div className="space-y-2.5">
          {!isOwner && topActors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              {t.noTopActors}
            </div>
          ) : (
            actorSlots.map((idx) => {
              const actor = topActors[idx]
              if (!actor) {
                return (
                  <button
                    key={`empty-actor-${idx}`}
                    type="button"
                    onClick={() => setPersonPicker({ type: 'top5', slot: topActors.length })}
                    className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-3 text-left transition hover:border-zinc-600 hover:bg-zinc-900/60"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-bold text-zinc-500">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-medium text-zinc-500">
                      {t.tapSlotToAdd}{idx + 1}
                    </span>
                    <Plus className="ml-auto h-4 w-4 text-zinc-600" />
                  </button>
                )
              }

              const photo = getPosterUrl(actor.profile_path, 'w185')
              return (
                <div
                  key={`${actor.id}-${idx}`}
                  onClick={() => isOwner && setPersonPicker({ type: 'top5', slot: idx })}
                  className={`flex items-center gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/65 p-2.5 transition ${
                    isOwner ? 'cursor-pointer hover:border-zinc-600' : ''
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${theme.badge}`}>
                    #{idx + 1}
                  </span>
                  {photo ? (
                    <img
                      src={photo}
                      alt={actor.name}
                      className="h-12 w-12 shrink-0 rounded-full border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-zinc-800">
                      <User className="h-5 w-5 text-zinc-500" />
                    </div>
                  )}
                  <p className="min-w-0 flex-1 truncate text-sm font-bold text-white">
                    {actor.name}
                  </p>

                  {isOwner && (
                    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMoveTopActor(idx, -1)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                      )}
                      {idx < topActors.length - 1 && (
                        <button
                          type="button"
                          onClick={() => handleMoveTopActor(idx, 1)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveTopActor(idx)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-rose-400"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {/* TAB 3: TOP 5 MOVIES */}
      {profileTab === 'movies' && (
        <div className="space-y-2.5">
          {!isOwner && topMovies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              {t.noTopMovies}
            </div>
          ) : (
            movieSlots.map((idx) => {
              const movie = topMovies[idx]
              if (!movie) {
                return (
                  <button
                    key={`empty-movie-${idx}`}
                    type="button"
                    onClick={() => setMovieSearchMode({ type: 'top5', slot: topMovies.length })}
                    className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-3 text-left transition hover:border-zinc-600 hover:bg-zinc-900/60"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-bold text-zinc-500">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-medium text-zinc-500">
                      {t.tapSlotToAdd}{idx + 1}
                    </span>
                    <Plus className="ml-auto h-4 w-4 text-zinc-600" />
                  </button>
                )
              }

              const poster = getPosterUrl(movie.poster_path, 'w185')
              return (
                <div
                  key={`${movie.id}-${idx}`}
                  onClick={() =>
                    setInfoModalMovie({
                      tmdb_id: movie.id,
                      title: movie.title,
                      poster_path: movie.poster_path,
                      release_year: movie.release_year,
                    })
                  }
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/65 p-2.5 transition hover:border-zinc-600"
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${theme.badge}`}>
                    #{idx + 1}
                  </span>
                  {poster ? (
                    <img
                      src={poster}
                      alt={movie.title}
                      className="h-14 w-10 shrink-0 rounded-lg border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-zinc-800">
                      <Film className="h-4 w-4 text-zinc-500" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{movie.title}</p>
                    {movie.release_year && (
                      <p className="text-xs text-zinc-400">{movie.release_year}</p>
                    )}
                  </div>

                  {isOwner && (
                    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMoveTopMovie(idx, -1)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                      )}
                      {idx < topMovies.length - 1 && (
                        <button
                          type="button"
                          onClick={() => handleMoveTopMovie(idx, 1)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setMovieSearchMode({ type: 'top5', slot: idx })}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveTopMovie(idx)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-rose-400"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      <DiaryDetailModal
        item={detailEntry}
        theme={theme}
        profiles={profiles}
        activeProfile={activeProfile}
        isOwner={isOwner}
        commentCount={
          detailEntry
            ? comments.filter((c) =>
                detailEntry.isClub
                  ? c.club_review_id === detailEntry.rawId
                  : c.personal_log_id === detailEntry.id
              ).length
            : 0
        }
        onClose={() => setDetailId(null)}
        onOpenComment={() => {
          if (!detailEntry) return
          setCommentTarget({
            type: detailEntry.isClub ? 'club' : 'personal',
            id: detailEntry.isClub ? detailEntry.rawId : detailEntry.id,
            title: detailEntry.title,
            authorProfile: activeProfile,
            rating: detailEntry.rating,
            reviewText: detailEntry.review,
          })
        }}
        onEdit={() => detailEntry && openEditModal(detailEntry)}
        onDelete={() => detailEntry && handleDeleteLog(detailEntry.id)}
      />

      <MovieInfoModal movie={infoModalMovie} onClose={() => setInfoModalMovie(null)} />

      <BadgesModal
        isOpen={badgesOpen}
        onClose={() => setBadgesOpen(false)}
        badges={badges}
        equippedTitle={activeProfile.equipped_title}
        isOwner={isOwner}
        theme={theme}
        onEquipTitle={(nextTitle) => updateProfileField({ equipped_title: nextTitle })}
      />

      <MemberPickerModal
        isOpen={memberPickerOpen}
        onClose={() => setMemberPickerOpen(false)}
        profiles={profiles}
        selectedId={activeProfile.id}
        currentUserId={user?.id}
        onSelect={(id) => {
          onSelectProfile(id)
          setCustomizing(false)
          setDetailId(null)
          setBadgesOpen(false)
        }}
      />

      <MediaPickerModal
        mode={mediaPickerMode}
        currentUrl={
          mediaPickerMode === 'avatar' ? activeProfile.avatar_url : activeProfile.bg_image_url
        }
        userId={user?.id}
        onClose={() => setMediaPickerMode(null)}
        onSelectUrl={async (url) => {
          const field = mediaPickerMode === 'avatar' ? 'avatar_url' : 'bg_image_url'
          await updateProfileField({ [field]: url })
        }}
      />

      <MovieSearchModal
        profiles={profiles}
        isOpen={Boolean(movieSearchMode)}
        onClose={() => setMovieSearchMode(null)}
        title={
          movieSearchMode?.type === 'top5'
            ? `${t.pickMovie}${movieSearchMode.slot + 1}`
            : t.logMovieTitle
        }
        onSelect={async (movie) => {
          const mode = movieSearchMode
          setMovieSearchMode(null)
          if (mode?.type === 'top5') {
            await handleSelectTopMovie(movie, mode.slot)
          } else {
            setEditingEntry(null)
            setPickedMovie(movie)
            setScores(DEFAULT_SCORES)
            setReview('')
          }
        }}
      />

      <PersonSearchModal
        isOpen={Boolean(personPicker)}
        onClose={() => setPersonPicker(null)}
        title={
          personPicker === 'director'
            ? t.searchFavDirector
            : personPicker?.type === 'top5'
              ? `${t.pickActor}${personPicker.slot + 1}`
              : t.searchFavActor
        }
        preferDepartment={personPicker === 'director' ? 'Directing' : 'Acting'}
        hasExisting={
          personPicker === 'director'
            ? Boolean(activeProfile.favorite_director)
            : personPicker === 'actor'
              ? Boolean(activeProfile.favorite_actor)
              : false
        }
        onClear={async () => {
          const mode = personPicker
          setPersonPicker(null)
          if (mode === 'director' || mode === 'actor') {
            const field = mode === 'director' ? 'favorite_director' : 'favorite_actor'
            await updateProfileField({ [field]: null })
          }
        }}
        onSelect={async (person) => {
          const mode = personPicker
          setPersonPicker(null)
          if (mode?.type === 'top5') {
            await handleSelectTopActor(person, mode.slot)
          } else {
            const field = mode === 'director' ? 'favorite_director' : 'favorite_actor'
            await updateProfileField({ [field]: person.name })
          }
        }}
      />

      <CommentsModal
        target={commentTarget}
        comments={comments}
        profiles={profiles}
        user={user}
        onClose={() => setCommentTarget(null)}
        onRefresh={onRefresh}
      />

      {(pickedMovie || editingEntry) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveReviewModal} className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <h3 className="mb-3 text-lg font-bold text-white">
              {editingEntry ? `${t.edit} "${editingEntry.title}"` : `${t.logBtn} "${pickedMovie.title}"`}
            </h3>

            <RatingSliders
              scores={scores}
              onChange={setScores}
              textColor={theme.text}
              accentClass={theme.slider}
            />

            <textarea
              rows={3}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder={t.writeReview}
              className="mt-4 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-base text-white outline-none focus:border-zinc-500"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={closeReviewModal}
                className="flex-1 rounded-xl bg-zinc-800 py-2.5 text-xs font-semibold text-zinc-300"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${theme.button}`}
              >
                {saving ? t.saving : editingEntry ? t.saveChanges : t.saveDiary}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}