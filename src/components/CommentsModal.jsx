import { useState } from 'react'
import { X, Send, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import UserAvatar from './UserAvatar'

export default function CommentsModal({ target, comments, profiles, user, onClose, onRefresh }) {
  const { t } = useLang()
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)

  if (!target) return null

  const targetComments = comments
    .filter((c) => {
      if (target.type === 'club') return c.club_review_id === target.id
      if (target.type === 'nominee') return c.club_movie_id === target.id
      return c.personal_log_id === target.id
    })
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

  const getProfile = (uid) => profiles.find((p) => p.id === uid)

  async function handleSend(e) {
    e.preventDefault()
    if (!body.trim() || !user) return
    setSending(true)
    try {
      const targetField =
        target.type === 'club'
          ? { club_review_id: target.id }
          : target.type === 'nominee'
            ? { club_movie_id: target.id }
            : { personal_log_id: target.id }

      const { error } = await supabase.from('review_comments').insert({
        user_id: user.id,
        body: body.trim(),
        ...targetField,
      })
      if (error) throw error
      setBody('')
      await onRefresh()
    } finally {
      setSending(false)
    }
  }

  async function handleDelete(commentId) {
    await supabase.from('review_comments').delete().eq('id', commentId)
    await onRefresh()
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80dvh] w-full max-w-lg flex-col rounded-t-3xl border border-zinc-800 bg-[#0c0c0f] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3.5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              {target.type === 'nominee' ? t.nomineeDiscussion : t.discussion}
            </p>
            <h3 className="truncate text-sm font-bold text-white">{target.title}</h3>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-zinc-900 bg-zinc-950/60 px-5 py-3">
          <div className="flex items-center gap-2">
            <UserAvatar profile={target.authorProfile} size="xs" />
            <span className="text-xs font-bold text-zinc-200">
              {target.authorProfile?.username || 'Member'}
            </span>
            {target.rating != null ? (
              <span className="text-xs font-bold text-red-400">★ {target.rating}/10</span>
            ) : (
              <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                {t.nominated}
              </span>
            )}
          </div>
          {target.reviewText && (
            <p className="mt-1.5 text-xs text-zinc-400">{target.reviewText}</p>
          )}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {targetComments.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">{t.noCommentsYet}</p>
          ) : (
            targetComments.map((c) => {
              const commenter = getProfile(c.user_id)
              return (
                <div key={c.id} className="flex items-start gap-2.5">
                  <UserAvatar profile={commenter} size="xs" />
                  <div className="min-w-0 flex-1 rounded-2xl border border-zinc-800/80 bg-zinc-900/70 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {commenter?.username || 'Member'}
                      </span>
                      {user?.id === c.user_id && (
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-300">{c.body}</p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {user && (
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-zinc-800/80 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
          >
            <input
              type="text"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t.writeComment}
              className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-base text-white outline-none focus:border-zinc-600"
            />
            <button
              type="submit"
              disabled={sending || !body.trim()}
              className="rounded-xl bg-red-600 p-2.5 text-white transition hover:bg-red-500 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}