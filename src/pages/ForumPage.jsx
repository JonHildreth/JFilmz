import { useState, useEffect } from 'react'
import {
  Plus,
  MessageCircle,
  ArrowUp,
  Film,
  X,
  Send,
  Trash2,
  CornerUpLeft,
  Eye,
  Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getPosterUrl } from '../lib/tmdb'
import UserAvatar from '../components/UserAvatar'
import MovieSearchModal from '../components/MovieSearchModal'
import { MovieInfoButton, MovieInfoPanel } from '../components/MovieInfo'

const CATEGORIES = [
  { key: 'All', label: 'All' },
  { key: 'Film Talk', label: '🎬 Film Talk' },
  { key: 'Hot Takes', label: '🔥 Hot Takes' },
  { key: 'Spoilers', label: '🎭 Spoilers' },
  { key: 'Ideas', label: '💡 Ideas' },
]

function timeAgo(iso) {
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (sec < 60) return 'Just now'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  return `${Math.floor(hr / 24)}d ago`
}

function ThreadModal({
  post,
  comments,
  upvotes,
  profiles,
  user,
  isAdmin,
  onClose,
  onToggleUpvote,
  onDeletePost,
  onRefresh,
}) {
  const [body, setBody] = useState('')
  const [replyingTo, setReplyingTo] = useState(null) // { id, userId, username }
  const [sending, setSending] = useState(false)
  const [infoExpanded, setInfoExpanded] = useState(false)
  const [spoilerRevealed, setSpoilerRevealed] = useState(false)

  useEffect(() => {
    setInfoExpanded(false)
    setSpoilerRevealed(false)
    setReplyingTo(null)
    setBody('')
  }, [post?.id])

  if (!post) return null

  const getProfile = (uid) => profiles.find((p) => p.id === uid)
  const author = getProfile(post.user_id)
  const postComments = comments
    .filter((c) => c.post_id === post.id)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

  const postUpvotes = upvotes.filter((u) => u.post_id === post.id)
  const hasUpvoted = user && postUpvotes.some((u) => u.user_id === user.id)
  const canDeletePost = user && (user.id === post.user_id || isAdmin)

  async function handleSendComment(e) {
    e.preventDefault()
    if (!body.trim() || !user) return
    setSending(true)
    try {
      const { error } = await supabase.from('forum_comments').insert({
        post_id: post.id,
        user_id: user.id,
        parent_id: replyingTo?.id || null,
        reply_to_user_id: replyingTo?.userId || null,
        body: body.trim(),
      })
      if (error) throw error
      setBody('')
      setReplyingTo(null)
      await onRefresh()
    } finally {
      setSending(false)
    }
  }

  async function handleDeleteComment(commentId) {
    await supabase.from('forum_comments').delete().eq('id', commentId)
    await onRefresh()
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-3xl border border-zinc-800 bg-[#0b0b0f] shadow-2xl sm:rounded-3xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <UserAvatar profile={author} size="sm" />
            <div>
              <p className="text-xs font-bold text-white">{author?.username || 'Member'}</p>
              <p className="text-[10px] text-zinc-500">
                {post.category} • {timeAgo(post.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {canDeletePost && (
              <button
                type="button"
                onClick={() => onDeletePost(post.id)}
                className="rounded-xl p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-rose-400"
                title="Delete thread"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Thread Body + Replies */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <h2 className="text-lg font-bold leading-snug text-white">{post.title}</h2>

            {post.is_spoiler && !spoilerRevealed ? (
              <button
                type="button"
                onClick={() => setSpoilerRevealed(true)}
                className="relative mt-2 w-full overflow-hidden rounded-2xl border border-red-500/30 bg-zinc-900/70 p-4 text-left"
              >
                <p className="select-none text-xs text-zinc-300 blur-sm">{post.body}</p>
                <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/55 text-xs font-bold text-red-300">
                  <Eye className="h-4 w-4" /> Spoiler — Tap to Reveal
                </span>
              </button>
            ) : (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                {post.body}
              </p>
            )}

            {/* Attached Movie Card */}
            {post.tmdb_id && (
              <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3">
                <div className="flex items-center gap-3">
                  {post.movie_poster ? (
                    <img
                      src={getPosterUrl(post.movie_poster, 'w185')}
                      alt={post.movie_title}
                      className="h-16 w-11 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
                      <Film className="h-4 w-4 text-zinc-600" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{post.movie_title}</p>
                    <p className="text-xs text-zinc-500">{post.movie_year}</p>
                  </div>
                  <MovieInfoButton
                    expanded={infoExpanded}
                    onToggle={() => setInfoExpanded(!infoExpanded)}
                  />
                </div>
                {infoExpanded && <MovieInfoPanel tmdbId={post.tmdb_id} />}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                disabled={!user}
                onClick={() => onToggleUpvote(post.id)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  hasUpvoted
                    ? 'bg-red-600 text-white'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
                {postUpvotes.length}
              </button>
              <span className="text-xs text-zinc-500">
                {postComments.length} {postComments.length === 1 ? 'comment' : 'comments'}
              </span>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-2.5 border-t border-zinc-800/80 pt-4">
            {postComments.length === 0 ? (
              <p className="py-4 text-center text-xs text-zinc-500">
                No comments yet. Drop your thoughts below!
              </p>
            ) : (
              postComments.map((c) => {
                const commenter = getProfile(c.user_id)
                const replyTarget = c.reply_to_user_id ? getProfile(c.reply_to_user_id) : null
                const canDeleteComment = user && (user.id === c.user_id || isAdmin)

                return (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <UserAvatar profile={commenter} size="xs" />
                    <div className="min-w-0 flex-1 rounded-2xl border border-zinc-800/80 bg-zinc-900/65 px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">
                            {commenter?.username || 'Member'}
                          </span>
                          <span className="text-[10px] text-zinc-500">{timeAgo(c.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {user && (
                            <button
                              type="button"
                              onClick={() =>
                                setReplyingTo({
                                  id: c.id,
                                  userId: c.user_id,
                                  username: commenter?.username || 'Member',
                                })
                              }
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400 hover:text-red-400"
                            >
                              <CornerUpLeft className="h-3 w-3" /> Reply
                            </button>
                          )}
                          {canDeleteComment && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c.id)}
                              className="text-zinc-500 hover:text-rose-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {replyTarget && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-red-400">
                          <CornerUpLeft className="h-2.5 w-2.5" /> @{replyTarget.username}
                        </p>
                      )}

                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-200">{c.body}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Sticky Comment Composer */}
        {user && (
          <form
            onSubmit={handleSendComment}
            className="border-t border-zinc-800/80 bg-zinc-950/90 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
          >
            {replyingTo && (
              <div className="mb-2 flex items-center justify-between rounded-xl border border-red-500/30 bg-red-950/30 px-3 py-1 text-[11px] text-red-300">
                <span>
                  Replying to <strong>@{replyingTo.username}</strong> (will notify them)
                </span>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={replyingTo ? `Reply to @${replyingTo.username}...` : 'Add to the thread...'}
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-base text-white outline-none focus:border-red-500"
              />
              <button
                type="submit"
                disabled={sending || !body.trim()}
                className="rounded-xl bg-gradient-to-b from-red-500 to-red-700 p-2.5 text-white transition hover:from-red-400 hover:to-red-600 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default function ForumPage({
  posts = [],
  comments = [],
  upvotes = [],
  profiles = [],
  user,
  initialPostId = null,
  onClearInitialPost,
  onRefresh,
}) {
  const [category, setCategory] = useState('All')
  const [activePostId, setActivePostId] = useState(initialPostId)
  const [revealedSpoilers, setRevealedSpoilers] = useState(new Set())

  // New Post Modal state
  const [composeOpen, setComposeOpen] = useState(false)
  const [newCategory, setNewCategory] = useState('Film Talk')
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [attachedMovie, setAttachedMovie] = useState(null)
  const [movieSearchOpen, setMovieSearchOpen] = useState(false)
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    if (initialPostId) {
      setActivePostId(initialPostId)
      onClearInitialPost?.()
    }
  }, [initialPostId, onClearInitialPost])

  const myProfile = profiles.find((p) => p.id === user?.id)
  const isAdmin = Boolean(myProfile?.is_admin)
  const getProfile = (uid) => profiles.find((p) => p.id === uid)

  const filteredPosts = posts.filter((p) =>
    category === 'All' ? true : p.category === category
  )

  const activePost = posts.find((p) => p.id === activePostId) || null

  async function handleCreatePost(e) {
    e.preventDefault()
    if (!newTitle.trim() || !newBody.trim() || !user) return
    setPosting(true)
    try {
      const { error } = await supabase.from('forum_posts').insert({
        user_id: user.id,
        category: newCategory,
        title: newTitle.trim(),
        body: newBody.trim(),
        is_spoiler: isSpoiler || newCategory === 'Spoilers',
        tmdb_id: attachedMovie?.id || null,
        movie_title: attachedMovie?.title || null,
        movie_poster: attachedMovie?.poster_path || null,
        movie_year: attachedMovie?.release_date?.slice(0, 4) || null,
      })
      if (error) throw error
      setComposeOpen(false)
      setNewTitle('')
      setNewBody('')
      setIsSpoiler(false)
      setAttachedMovie(null)
      setNewCategory('Film Talk')
      await onRefresh()
    } finally {
      setPosting(false)
    }
  }

  async function handleToggleUpvote(postId) {
    if (!user) return
    const existing = upvotes.find((u) => u.post_id === postId && u.user_id === user.id)
    if (existing) {
      await supabase.from('forum_upvotes').delete().eq('id', existing.id)
    } else {
      await supabase.from('forum_upvotes').insert({ post_id: postId, user_id: user.id })
    }
    await onRefresh()
  }

  async function handleDeletePost(postId) {
    setActivePostId(null)
    await supabase.from('forum_posts').delete().eq('id', postId)
    await onRefresh()
  }

  function revealSpoiler(e, postId) {
    e.stopPropagation()
    setRevealedSpoilers((prev) => new Set(prev).add(postId))
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
            Club Lounge
          </p>
          <h1 className="font-cinema text-2xl font-bold tracking-wide text-white">Forum</h1>
        </div>
        {user && (
          <button
            onClick={() => setComposeOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-red-500 to-red-700 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-red-950/50 hover:from-red-400 hover:to-red-600"
          >
            <Plus className="h-4 w-4" />
            New Post
          </button>
        )}
      </div>

      {/* Category Filter Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setCategory(cat.key)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              category === cat.key
                ? 'border-red-500/60 bg-red-600/20 text-red-200'
                : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Thread Feed */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center">
          <Sparkles className="mx-auto mb-2.5 h-8 w-8 text-zinc-700" />
          <p className="font-semibold text-zinc-300">No threads here yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Start a discussion, drop a hot take, or debate the Current Watch!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => {
            const author = getProfile(post.user_id)
            const postComments = comments.filter((c) => c.post_id === post.id)
            const postUpvotes = upvotes.filter((u) => u.post_id === post.id)
            const hasUpvoted = user && postUpvotes.some((u) => u.user_id === user.id)
            const spoilerHidden = post.is_spoiler && !revealedSpoilers.has(post.id)

            return (
              <div
                key={post.id}
                onClick={() => setActivePostId(post.id)}
                className="cursor-pointer rounded-3xl border border-zinc-800/90 bg-gradient-to-b from-zinc-900/80 to-[#09090c] p-4 shadow-lg transition hover:border-zinc-700"
              >
                {/* Author + Category */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserAvatar profile={author} size="xs" />
                    <span className="text-xs font-bold text-zinc-200">
                      {author?.username || 'Member'}
                    </span>
                    <span className="text-[10px] text-zinc-500">• {timeAgo(post.created_at)}</span>
                  </div>
                  <span className="rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-400">
                    {post.category}
                  </span>
                </div>

                {/* Title + Body */}
                <h3 className="mt-2.5 text-base font-bold leading-snug text-white">{post.title}</h3>

                {spoilerHidden ? (
                  <button
                    type="button"
                    onClick={(e) => revealSpoiler(e, post.id)}
                    className="relative mt-2 w-full overflow-hidden rounded-xl border border-red-500/25 bg-zinc-950/80 p-3 text-left"
                  >
                    <p className="line-clamp-2 select-none text-xs text-zinc-400 blur-sm">
                      {post.body}
                    </p>
                    <span className="absolute inset-0 flex items-center justify-center gap-1 bg-black/50 text-[11px] font-bold text-red-300">
                      <Eye className="h-3.5 w-3.5" /> Spoiler — Tap to Reveal
                    </span>
                  </button>
                ) : (
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                    {post.body}
                  </p>
                )}

                {/* Optional Attached Movie Mini Card */}
                {post.tmdb_id && (
                  <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-zinc-800/80 bg-zinc-950/75 p-2">
                    {post.movie_poster ? (
                      <img
                        src={getPosterUrl(post.movie_poster, 'w185')}
                        alt={post.movie_title}
                        className="h-12 w-8 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
                        <Film className="h-4 w-4 text-zinc-600" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-zinc-200">{post.movie_title}</p>
                      <p className="text-[10px] text-zinc-500">{post.movie_year}</p>
                    </div>
                  </div>
                )}

                {/* Footer Actions */}
                <div className="mt-3 flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!user}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleToggleUpvote(post.id)
                    }}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                      hasUpvoted
                        ? 'bg-red-600 text-white'
                        : 'border border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    {postUpvotes.length}
                  </button>

                  <span className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-xs font-semibold text-zinc-300">
                    <MessageCircle className="h-3.5 w-3.5 text-zinc-400" />
                    {postComments.length}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Thread Detail Modal */}
      <ThreadModal
        post={activePost}
        comments={comments}
        upvotes={upvotes}
        profiles={profiles}
        user={user}
        isAdmin={isAdmin}
        onClose={() => setActivePostId(null)}
        onToggleUpvote={handleToggleUpvote}
        onDeletePost={handleDeletePost}
        onRefresh={onRefresh}
      />

      {/* New Post Composer Modal */}
      {composeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreatePost}
            className="w-full max-w-md space-y-3.5 rounded-3xl border border-zinc-800 bg-[#0d0d11] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-cinema text-lg font-bold text-white">New Forum Post</h2>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.filter((c) => c.key !== 'All').map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setNewCategory(cat.key)
                    if (cat.key === 'Spoilers') setIsSpoiler(true)
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    newCategory === cat.key
                      ? 'border-red-500/60 bg-red-600/20 text-red-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Thread title..."
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5 text-base font-semibold text-white outline-none focus:border-red-500"
              required
            />

            <textarea
              rows={4}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Write your hot take, review debate, or question..."
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] p-3.5 text-base text-white outline-none focus:border-red-500"
              required
            />

            {/* Optional Movie Attachment */}
            {attachedMovie ? (
              <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  {attachedMovie.poster_path && (
                    <img
                      src={getPosterUrl(attachedMovie.poster_path, 'w185')}
                      alt={attachedMovie.title}
                      className="h-10 w-7 rounded object-cover"
                    />
                  )}
                  <span className="truncate text-xs font-bold text-white">
                    {attachedMovie.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedMovie(null)}
                  className="text-xs text-zinc-400 hover:text-rose-400"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMovieSearchOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
                >
                  <Film className="h-3.5 w-3.5 text-red-400" />
                  Attach Movie (Optional)
                </button>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
                  <input
                    type="checkbox"
                    checked={isSpoiler}
                    onChange={(e) => setIsSpoiler(e.target.checked)}
                    className="accent-red-500"
                  />
                  Spoiler blur
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={posting}
              className="w-full rounded-2xl bg-gradient-to-b from-red-500 to-red-700 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/50 hover:from-red-400 hover:to-red-600 disabled:opacity-50"
            >
              {posting ? 'Posting...' : 'Post Thread'}
            </button>
          </form>
        </div>
      )}

      <MovieSearchModal
        profiles={profiles}
        isOpen={movieSearchOpen}
        onClose={() => setMovieSearchOpen(false)}
        title="Attach a movie to your post..."
        onSelect={(movie) => {
          setAttachedMovie(movie)
          setMovieSearchOpen(false)
        }}
      />
    </div>
  )
}