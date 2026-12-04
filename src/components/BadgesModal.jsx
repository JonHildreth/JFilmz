import {
  X,
  Award,
  Lock,
  Check,
  Film,
  Star,
  Trophy,
  PenTool,
  MessagesSquare,
  ListChecks,
  Clapperboard,
} from 'lucide-react'
import { useLang } from '../lib/i18n'

const ICON_MAP = {
  clapper: Clapperboard,
  film: Film,
  star: Star,
  award: Award,
  trophy: Trophy,
  pen: PenTool,
  forum: MessagesSquare,
  list: ListChecks,
}

export default function BadgesModal({
  isOpen,
  onClose,
  badges = [],
  equippedTitle,
  isOwner,
  theme,
  onEquipTitle,
}) {
  const { lang, t } = useLang()
  if (!isOpen) return null

  const unlockedCount = badges.filter((b) => b.unlocked).length

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-md sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[84dvh] w-full max-w-lg flex-col rounded-t-3xl border border-zinc-800 bg-[#0a0a0d] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
          <div>
            <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.text}`}>
              {unlockedCount} / {badges.length} {t.unlockedLabel}
            </p>
            <h2 className="font-cinema text-lg font-bold tracking-wide text-white">
              {t.badgesTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {isOwner && equippedTitle && (
              <button
                type="button"
                onClick={() => onEquipTitle(null)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-400 hover:text-rose-400"
              >
                {t.unequipTitle}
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

        <div className="space-y-2.5 overflow-y-auto p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          {badges.map((badge) => {
            const Icon = ICON_MAP[badge.icon] || Award
            const badgeName = badge.name[lang] || badge.name.en
            const badgeDesc = badge.desc[lang] || badge.desc.en
            const titleLabel = badge.title[lang] || badge.title.en
            const isEquipped = equippedTitle === badge.title.en
            const pct = Math.round((badge.progress / badge.target) * 100)

            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-3.5 transition ${
                  badge.unlocked
                    ? isEquipped
                      ? `${theme.border} bg-zinc-900/90`
                      : 'border-zinc-800 bg-zinc-900/65'
                    : 'border-zinc-900 bg-zinc-950/60 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  {badge.image ? (
                    <div className="relative h-11 w-11 shrink-0">
                      <img
                        src={badge.image}
                        alt={badgeName}
                        className={`h-11 w-11 rounded-full object-cover ring-1 ${
                          badge.unlocked
                            ? 'ring-white/25 shadow-md'
                            : 'opacity-30 grayscale ring-zinc-800'
                        }`}
                      />
                      {!badge.unlocked && (
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950">
                          <Lock className="h-2.5 w-2.5 text-zinc-400" />
                        </span>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${
                        badge.unlocked
                          ? theme.badge
                          : 'border-zinc-800 bg-zinc-900 text-zinc-600'
                      }`}
                    >
                      {badge.unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-white">{badgeName}</p>
                      <span className="shrink-0 text-[10px] font-semibold text-zinc-500">
                        {badge.progress}/{badge.target}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">{badgeDesc}</p>

                    {!badge.unlocked && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-zinc-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                        {badge.image && (
                          <img
                            src={badge.image}
                            alt=""
                            className={`h-3.5 w-3.5 rounded-full object-cover ${
                              badge.unlocked ? '' : 'opacity-40 grayscale'
                            }`}
                          />
                        )}
                        {t.titleReward}: {titleLabel}
                      </span>

                      {isOwner && badge.unlocked && (
                        <button
                          type="button"
                          onClick={() => onEquipTitle(isEquipped ? null : badge.title.en)}
                          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                            isEquipped
                              ? `${theme.badge} border`
                              : 'border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="h-3 w-3" /> {t.equippedLabel}
                            </>
                          ) : (
                            t.equipTitle
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}