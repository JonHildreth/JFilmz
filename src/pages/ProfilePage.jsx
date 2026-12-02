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
  Sparkles
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getPosterUrl } from '../lib/tmdb'
import { COLOR_THEMES, FONT_STYLES } from '../lib/themes'
import MovieSearchModal from '../components/MovieSearchModal'
import PersonSearchModal from '../components/PersonSearchModal'
import { RatingSliders, RatingBreakdown, calcOverall } from '../components/RatingSliders'
import { MovieInfoButton, MovieInfoPanel } from '../components/MovieInfo'
import UserAvatar from '../components/UserAvatar'
import CommentsModal from '../components/CommentsModal'
import MemberPickerModal from '../components/MemberPickerModal'
import MediaPickerModal from '../components/MediaPickerModal'
import { fetchCreditsBrief, useFavMatch } from '../lib/favMatch'

const DEFAULT_SCORES = { plot: 8, acting: 8, visuals: 8, character: 8 }

function DiaryCard({
  item,
  theme,
  profiles,
  activeProfile,
  isOwner,
  isExpanded,
  commentCount,
  onToggleExpand,
  onOpenComment,
  onEdit,
  onDelete,
}) {
  const favMatches = useFavMatch(item, profiles)
  const hasFav = favMatches.length > 0

  return (
    <div
      className={`rounded-2xl border bg-zinc-900/60 p-3 transition ${
        hasFav ? 'animate-fav-glow' : 'border-zinc-800/90'
      }`}
    >
      {hasFav && (
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          <Sparkles className="h-3 w-3" />
          {favMatches.map((m) => `${m.username}'s Fav: ${m.person}`).join(' • ')}
        </div>
      )}

      <div className="flex gap-3">
        {item.poster_path ? (
          <img
            src={getPosterUrl(item.poster_path, 'w185')}
            alt={item.title}
            className="h-24 w-16 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-xl bg-zinc-800">
            <Film className="h-5 w-5 text-zinc-600" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-white">{item.title}</h3>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-400">
                <span>{item.release_year}</span>
                {item.isClub && (
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] ${theme.badge}`}>
                    Club Watch
                  </span>
                )}
              </div>
            </div>

            <span className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold ${theme.badge}`}>
              <Star className="h-3 w-3 fill-current" />
              {item.rating}
            </span>
          </div>

          <RatingBreakdown item={item} />

          {item.review && (
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">{item.review}</p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            {item.tmdb_id && (
              <MovieInfoButton expanded={isExpanded} onToggle={onToggleExpand} />
            )}
            <button
              type="button"
              onClick={onOpenComment}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2 py-1 text-[11px] text-zinc-400 hover:border-zinc-700 hover:text-white"
            >
              <MessageCircle className="h-3 w-3" />
              {commentCount > 0 ? commentCount : 'Comment'}
            </button>
            {isOwner && (
              <button
                onClick={onEdit}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
            )}
            {isOwner && !item.isClub && (
              <button
                onClick={onDelete}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-rose-400"
              >
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {isExpanded && item.tmdb_id && <MovieInfoPanel tmdbId={item.tmdb_id} />}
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
  const [memberPickerOpen, setMemberPickerOpen] = useState(false)
  const [mediaPickerMode, setMediaPickerMode] = useState(null) // 'avatar' | 'bg' | null
  const [customizing, setCustomizing] = useState(false)
  const [filter, setFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)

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

  const allEntries = [...userLogs, ...userClubReviews].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )

  const filteredEntries = allEntries.filter((item) => {
    if (filter === 'personal') return !item.isClub
    if (filter === 'club') return item.isClub
    return true
  })

  const avgRating =
    allEntries.length > 0
      ? (allEntries.reduce((acc, item) => acc + Number(item.rating), 0) / allEntries.length).toFixed(1)
      : '—'

  const nominationWins = clubMovies.filter(
    (m) => m.picked_by === activeProfile?.id && m.won_nomination
  ).length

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
    await supabase.from('personal_logs').delete().eq('id', logId)
    await onRefresh()
  }

  if (!activeProfile) {
    return (
      <div className="py-12 text-center text-sm text-zinc-400">
        No member profiles yet.
      </div>
    )
  }

  return (
    <div className={`space-y-5 pb-8 ${fontClass}`}>
      {/* Top Row: Member Cards Overlay Trigger + Quick Actions */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMemberPickerOpen(true)}
          className={`flex min-w-0 flex-1 items-center justify-between rounded-2xl border bg-[#0c0c0f]/90 px-3 py-2 text-left transition hover:bg-zinc-900 ${theme.border}`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <UserAvatar profile={activeProfile} size="xs" />
            <span className="truncate text-sm font-bold text-white">
              {activeProfile.username}
            </span>
            {isOwner && (
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.badge}`}>
                You
              </span>
            )}
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" />
        </button>

        {isOwner && (
          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => setCustomizing(!customizing)}
              className={`rounded-2xl border bg-[#0c0c0f]/90 p-2.5 text-zinc-200 transition hover:bg-zinc-800 ${
                customizing ? theme.border : 'border-zinc-800'
              }`}
              title="Customize profile"
            >
              <Palette className={`h-4 w-4 ${customizing ? theme.text : ''}`} />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${theme.button}`}
            >
              <Plus className="h-4 w-4" />
              Log
            </button>
          </div>
        )}
      </div>

      {/* Profile Hero Card */}
      <div
        className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-5 shadow-2xl ${theme.border} ${theme.glow}`}
      >
        {activeProfile.bg_image_url && (
          <img
            src={activeProfile.bg_image_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className="relative z-10">
          <div className="flex items-center gap-3.5">
            <UserAvatar profile={activeProfile} size="lg" className="shadow-xl" />
            <div className="min-w-0">
              <div className="inline-block max-w-full rounded-2xl border border-white/10 bg-black/65 px-3.5 py-2 backdrop-blur-md">
                <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.text}`}>
                  {isOwner ? 'Your Film Diary' : 'Member Diary'}
                </p>
                <h1 className="truncate text-xl font-bold text-white sm:text-2xl">
                  {activeProfile.username}
                </h1>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-black/45 p-3 text-center backdrop-blur-sm">
              <p className="text-lg font-bold text-white">{allEntries.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">Logged</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/45 p-3 text-center backdrop-blur-sm">
              <p className={`text-lg font-bold ${theme.text}`}>{avgRating}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">Avg Score</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/45 p-3 text-center backdrop-blur-sm">
              <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-white">
                <Trophy className={`h-4 w-4 ${theme.text}`} />
                {nominationWins}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">Vote Wins</p>
            </div>
          </div>

          {/* Favorite Director & Favorite Actor */}
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!isOwner}
              onClick={() => isOwner && setPersonPicker('director')}
              className={`rounded-2xl border border-white/10 bg-black/45 p-3 text-left backdrop-blur-sm transition ${
                isOwner ? 'hover:border-white/25 hover:bg-black/60' : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                  <Film className={`h-3 w-3 ${theme.text}`} />
                  Fav Director
                </p>
                {isOwner && <Pencil className="h-3 w-3 text-zinc-500" />}
              </div>
              <p className="mt-1 truncate text-xs font-bold text-white">
                {activeProfile.favorite_director || (isOwner ? 'Tap to set...' : '—')}
              </p>
            </button>

            <button
              type="button"
              disabled={!isOwner}
              onClick={() => isOwner && setPersonPicker('actor')}
              className={`rounded-2xl border border-white/10 bg-black/45 p-3 text-left backdrop-blur-sm transition ${
                isOwner ? 'hover:border-white/25 hover:bg-black/60' : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                  <User className={`h-3 w-3 ${theme.text}`} />
                  Fav Actor
                </p>
                {isOwner && <Pencil className="h-3 w-3 text-zinc-500" />}
              </div>
              <p className="mt-1 truncate text-xs font-bold text-white">
                {activeProfile.favorite_actor || (isOwner ? 'Tap to set...' : '—')}
              </p>
            </button>
          </div>

          {/* Clean Customize Panel (Color, Font, + Overlay Triggers for Avatar & Background) */}
          {customizing && isOwner && (
            <div className="mt-4 space-y-3.5 rounded-2xl border border-zinc-800 bg-zinc-950/95 p-4">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Color Scheme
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
                  Font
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
                  Change Avatar
                </button>
                <button
                  type="button"
                  onClick={() => setMediaPickerMode('bg')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800"
                >
                  <ImageIcon className={`h-4 w-4 ${theme.text}`} />
                  Background
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Diary Filter Tabs */}
      <div className="grid grid-cols-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-1">
        {[
          { key: 'all', label: `All (${allEntries.length})` },
          { key: 'personal', label: `Personal (${userLogs.length})` },
          { key: 'club', label: `Club (${userClubReviews.length})` },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={`rounded-xl py-1.5 text-xs font-semibold transition ${
              filter === item.key ? theme.button : 'text-zinc-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Watch Log & Reviews */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
          No movies in this view yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((item) => {
            const isExpanded = expandedId === item.id
            const commentCount = comments.filter((c) =>
              item.isClub ? c.club_review_id === item.rawId : c.personal_log_id === item.id
            ).length

            return (
              <div key={item.id} className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-3">
                <div className="flex gap-3">
                  {item.poster_path ? (
                    <img
                      src={getPosterUrl(item.poster_path, 'w185')}
                      alt={item.title}
                      className="h-24 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-xl bg-zinc-800">
                      <Film className="h-5 w-5 text-zinc-600" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white">{item.title}</h3>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-400">
                          <span>{item.release_year}</span>
                          {item.isClub && (
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] ${theme.badge}`}>
                              Club Watch
                            </span>
                          )}
                        </div>
                      </div>

                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold ${theme.badge}`}>
                        <Star className="h-3 w-3 fill-current" />
                        {item.rating}
                      </span>
                    </div>

                    <RatingBreakdown item={item} />

                    {item.review && (
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300">{item.review}</p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      {item.tmdb_id && (
                        <MovieInfoButton
                          expanded={isExpanded}
                          onToggle={() => setExpandedId(isExpanded ? null : item.id)}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setCommentTarget({
                            type: item.isClub ? 'club' : 'personal',
                            id: item.isClub ? item.rawId : item.id,
                            title: item.title,
                            authorProfile: activeProfile,
                            rating: item.rating,
                            reviewText: item.review,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2 py-1 text-[11px] text-zinc-400 hover:border-zinc-700 hover:text-white"
                      >
                        <MessageCircle className="h-3 w-3" />
                        {commentCount > 0 ? commentCount : 'Comment'}
                      </button>
                      {isOwner && (
                        <button
                          onClick={() => openEditModal(item)}
                          className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                      )}
                      {isOwner && !item.isClub && (
                        <button
                          onClick={() => handleDeleteLog(item.id)}
                          className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isExpanded && item.tmdb_id && <MovieInfoPanel tmdbId={item.tmdb_id} />}
              </div>
            )
          })}
        </div>
      )}

      {/* Member Cards Overlay */}
      <MemberPickerModal
        isOpen={memberPickerOpen}
        onClose={() => setMemberPickerOpen(false)}
        profiles={profiles}
        selectedId={activeProfile.id}
        currentUserId={user?.id}
        onSelect={(id) => {
          onSelectProfile(id)
          setCustomizing(false)
          setExpandedId(null)
        }}
      />

      {/* Separate Avatar & Background Picker Overlay */}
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
        title="Log a movie you watched..."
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
        title={personPicker === 'director' ? 'Search favorite director...' : 'Search favorite actor...'}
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
              {editingEntry ? `Edit "${editingEntry.title}"` : `Log "${pickedMovie.title}"`}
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
              placeholder="Write your review..."
              className="mt-4 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-base text-white outline-none focus:border-zinc-500"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={closeReviewModal}
                className="flex-1 rounded-xl bg-zinc-800 py-2.5 text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`flex-1 rounded-xl py-2.5 text-xs font-bold ${theme.button}`}
              >
                {saving ? 'Saving...' : editingEntry ? 'Save Changes' : 'Save to Diary'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}