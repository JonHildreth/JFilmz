import { useState } from 'react'
import {
  Palette,
  Plus,
  Star,
  Trash2,
  Film,
  Trophy,
  ChevronDown,
  Pencil,
  User,
  Image as ImageIcon,
  MessageCircle,
  Smile,
  Sparkles,
  Search,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getPosterUrl } from '../lib/tmdb'
import { fetchCreditsBrief, useFavMatch } from '../lib/favMatch'
import { COLOR_THEMES, FONT_STYLES, resolveMediaUrl } from '../lib/themes'
import { useLang, LangToggle } from '../lib/i18n'
import MovieSearchModal from '../components/MovieSearchModal'
import PersonSearchModal from '../components/PersonSearchModal'
import { RatingSliders, RatingBreakdown, calcOverall } from '../components/RatingSliders'
import { MovieInfoButton, MovieInfoPanel } from '../components/MovieInfo'
import UserAvatar from '../components/UserAvatar'
import CommentsModal from '../components/CommentsModal'
import MemberPickerModal from '../components/MemberPickerModal'
import MediaPickerModal from '../components/MediaPickerModal'

const DEFAULT_SCORES = { plot: 8, acting: 8, visuals: 8, character: 8 }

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
  user,
  selectedId,
  onSelectProfile,
  onRefresh,
}) {
  const { t } = useLang()
  const [memberPickerOpen, setMemberPickerOpen] = useState(false)
  const [mediaPickerMode, setMediaPickerMode] = useState(null)
  const [customizing, setCustomizing] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [diaryQuery, setDiaryQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [detailId, setDetailId] = useState(null)

  const [searchOpen, setSearchOpen] = useState(false)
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

  const visibleEntries = allEntries
    .filter((item) =>
      diaryQuery.trim()
        ? item.title.toLowerCase().includes(diaryQuery.toLowerCase().trim())
        : true
    )
    .sort((a, b) => {
      if (sortBy === 'highest') return Number(b.rating) - Number(a.rating)
      if (sortBy === 'lowest') return Number(a.rating) - Number(b.rating)
      return new Date(b.created_at) - new Date(a.created_at)
    })

  const detailEntry = allEntries.find((e) => e.id === detailId) || null

  const avgRating =
    allEntries.length > 0
      ? (allEntries.reduce((acc, item) => acc + Number(item.rating), 0) / allEntries.length).toFixed(1)
      : '—'

  const nominationWins = clubMovies.filter(
    (m) => m.picked_by === activeProfile?.id && m.won_nomination
  ).length

  const otherProfiles = profiles.filter((p) => p.id !== activeProfile?.id)

  async function updateProfileField(updates) {
    if (!isOwner) return
    await supabase.from('profiles').update(updates).eq('id', activeProfile.id)
    await onRefresh()
  }

  function openEditModal(item) {
    if (!isOwner) return
    setPickedMovie(null)
    setEditingEntry(item)
    setScores({
      plot: item.rating_plot ?? item.rating ?? 8,
      acting: item.rating_acting ?? item.rating ?? 8,
      visuals: item.rating_visuals ?? item.rating ?? 8,
      character: item.rating_character ?? item.rating ?? 8,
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

  return (
    <div className={`space-y-5 pb-8 ${fontClass}`}>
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
              onClick={() => setSearchOpen(true)}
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
          <div className="flex items-center gap-3.5">
            <UserAvatar profile={activeProfile} size="lg" className="ring-2 ring-white/75 shadow-xl" />
            <div className="min-w-0">
              <div className="inline-block max-w-full rounded-2xl border border-white/10 bg-black/65 px-3.5 py-2 backdrop-blur-md">
                <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.text}`}>
                  {isOwner ? t.yourDiary : t.memberDiary}
                </p>
                <h1 className="truncate text-xl font-bold text-white sm:text-2xl">
                  {activeProfile.username}
                </h1>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-black/60 p-3 text-center backdrop-blur-sm">
              <p className="text-lg font-bold text-white">{allEntries.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">{t.logged}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/60 p-3 text-center backdrop-blur-sm">
              <p className={`text-lg font-bold ${theme.text}`}>{avgRating}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">{t.avgScore}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/60 p-3 text-center backdrop-blur-sm">
              <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-white">
                <Trophy className={`h-4 w-4 ${theme.text}`} />
                {nominationWins}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">{t.voteWins}</p>
            </div>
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

      {allEntries.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={diaryQuery}
              onChange={(e) => setDiaryQuery(e.target.value)}
              placeholder={t.filterWatched}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 py-2 pl-8 pr-3 text-base text-white outline-none focus:border-zinc-600 sm:text-xs"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs font-semibold text-zinc-200 outline-none"
          >
            <option value="newest">{t.newest}</option>
            <option value="highest">{t.topRated}</option>
            <option value="lowest">{t.lowestRated}</option>
          </select>
        </div>
      )}

      {visibleEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
          {allEntries.length === 0 ? t.noLoggedYet : t.noMatchFilter}
        </div>
      ) : (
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
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={t.logMovieTitle}
        onSelect={(movie) => {
          setEditingEntry(null)
          setPickedMovie(movie)
          setScores(DEFAULT_SCORES)
          setReview('')
          setSearchOpen(false)
        }}
      />

      <PersonSearchModal
        isOpen={Boolean(personPicker)}
        onClose={() => setPersonPicker(null)}
        title={personPicker === 'director' ? t.searchFavDirector : t.searchFavActor}
        preferDepartment={personPicker === 'director' ? 'Directing' : 'Acting'}
        hasExisting={
          personPicker === 'director'
            ? Boolean(activeProfile.favorite_director)
            : Boolean(activeProfile.favorite_actor)
        }
        onClear={async () => {
          const field = personPicker === 'director' ? 'favorite_director' : 'favorite_actor'
          setPersonPicker(null)
          await updateProfileField({ [field]: null })
        }}
        onSelect={async (person) => {
          const field = personPicker === 'director' ? 'favorite_director' : 'favorite_actor'
          setPersonPicker(null)
          await updateProfileField({ [field]: person.name })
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