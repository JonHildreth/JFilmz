import { X, Check } from 'lucide-react'
import { COLOR_THEMES, resolveMediaUrl } from '../lib/themes'
import { getEquippedBadge } from '../lib/badges'
import { useLang } from '../lib/i18n'
import UserAvatar from './UserAvatar'

export default function MemberPickerModal({
  isOpen,
  onClose,
  profiles,
  selectedId,
  currentUserId,
  onSelect,
}) {
  const { lang, t } = useLang()
  if (!isOpen) return null

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 p-3 pt-16 backdrop-blur-md sm:p-6 sm:pt-20"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[78dvh] w-full max-w-lg flex-col rounded-3xl border border-zinc-800 bg-[#0a0a0d] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {t.jfilmzDir}
            </p>
            <h2 className="font-cinema text-lg font-bold tracking-wide text-white">
              {t.selectMember}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 overflow-y-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {profiles.map((p) => {
            const pTheme = COLOR_THEMES[p.accent_color] || COLOR_THEMES.rose
            const isSelected = p.id === selectedId
            const isMe = p.id === currentUserId
            const bgSrc = resolveMediaUrl(p.bg_image_url, 'bg')
            const equippedBadge = getEquippedBadge(p.equipped_title, lang)

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelect(p.id)
                  onClose()
                }}
                className={`group relative h-28 overflow-hidden rounded-2xl border bg-gradient-to-br p-3 text-left transition active:scale-[0.98] ${
                  isSelected
                    ? `${pTheme.border} ring-2 ring-white/50`
                    : 'border-zinc-800 hover:border-zinc-600'
                } ${pTheme.glow}`}
              >
                {bgSrc && (
                  <img
                    src={bgSrc}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                )}

                <div className="relative z-10 flex h-full flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <UserAvatar profile={p} size="md" className="ring-2 ring-white/75 shadow-lg" />
                    <div className="flex items-center gap-1">
                      {isMe && (
                        <span className="rounded-full border border-white/15 bg-black/60 px-2 py-0.5 text-[9px] font-bold text-zinc-200 backdrop-blur-sm">
                          {t.you}
                        </span>
                      )}
                      {isSelected && (
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full border bg-black/70 ${pTheme.badge}`}>
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="inline-block max-w-full self-start rounded-xl border border-white/10 bg-black/70 px-2.5 py-1 backdrop-blur-md">
                    <p className="truncate text-xs font-bold text-white">{p.username}</p>
                    {equippedBadge && (
                      <p className={`mt-0.5 flex items-center gap-1 truncate text-[9px] font-bold ${pTheme.text}`}>
                        {equippedBadge.image && (
                          <img
                            src={equippedBadge.image}
                            alt=""
                            className="h-3 w-3 shrink-0 rounded-full object-cover"
                          />
                        )}
                        <span className="truncate">{equippedBadge.label}</span>
                      </p>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}