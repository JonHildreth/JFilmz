import { X, Bell, MessageCircle, ThumbsUp, CheckCheck, Trash2 } from 'lucide-react'
import { useLang } from '../lib/i18n'
import UserAvatar from './UserAvatar'

function timeAgo(iso, justNowLabel) {
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (sec < 60) return justNowLabel
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h`
  return `${Math.floor(hr / 24)}d`
}

export default function NotificationsModal({
  isOpen,
  onClose,
  notifications,
  profiles,
  onOpenNotification,
  onMarkAllRead,
  onClearAll,
}) {
  const { t } = useLang()
  if (!isOpen) return null

  const getProfile = (uid) => profiles.find((p) => p.id === uid)
  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 p-3 pt-16 backdrop-blur-md sm:p-6 sm:pt-20"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[76dvh] w-full max-w-lg flex-col rounded-3xl border border-zinc-800 bg-[#0a0a0d] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-red-400" />
            <h2 className="font-cinema text-base font-bold tracking-wide text-white">
              {t.notifications}
            </h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:text-white"
              >
                <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
                {t.readAll}
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-xl p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
          {notifications.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-500">{t.allQuiet}</div>
          ) : (
            notifications.map((n) => {
              const actor = getProfile(n.actor_id)
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onOpenNotification(n)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                    n.is_read
                      ? 'border-zinc-800/60 bg-zinc-900/35 text-zinc-400 hover:bg-zinc-900/70'
                      : 'border-red-500/35 bg-red-950/20 text-white hover:bg-red-950/30'
                  }`}
                >
                  <div className="relative shrink-0">
                    <UserAvatar profile={actor} size="sm" />
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-zinc-900 bg-zinc-950">
                      {n.kind === 'vote' ? (
                        <ThumbsUp className="h-2.5 w-2.5 text-amber-400" />
                      ) : (
                        <MessageCircle className="h-2.5 w-2.5 text-red-400" />
                      )}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-snug">{n.message}</p>
                    <p className="mt-1 text-[10px] text-zinc-500">
                      {timeAgo(n.created_at, t.justNow)}
                    </p>
                  </div>

                  {!n.is_read && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}