import { useState } from 'react'
import { X, Upload, Check, Trash2 } from 'lucide-react'
import { ALL_AVATARS, ALL_BACKGROUNDS, resolveMediaUrl } from '../lib/themes'
import { uploadProfileImage } from '../lib/imageUpload'
import { useLang } from '../lib/i18n'

export default function MediaPickerModal({
  mode,
  currentUrl,
  userId,
  onSelectUrl,
  onClose,
}) {
  const { t } = useLang()
  const [uploading, setUploading] = useState(false)

  if (!mode) return null

  const isAvatar = mode === 'avatar'
  const items = isAvatar ? ALL_AVATARS : ALL_BACKGROUNDS
  const resolvedCurrent = resolveMediaUrl(currentUrl, isAvatar ? 'avatar' : 'bg')

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file || !userId) return
    setUploading(true)
    try {
      const url = await uploadProfileImage(userId, file, isAvatar ? 'avatar' : 'bg')
      await onSelectUrl(url)
      onClose()
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handlePickPreset(item) {
    const valueToSave = item.url.startsWith('data:') ? item.url : `preset:${item.id}`
    await onSelectUrl(valueToSave)
    onClose()
  }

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
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {t.profileCustom}
            </p>
            <h2 className="font-cinema text-lg font-bold tracking-wide text-white">
              {isAvatar ? t.chooseAvatar : t.chooseBackground}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-zinc-900 px-4 py-3">
          <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800">
            <Upload className="h-4 w-4" />
            {uploading ? t.uploading : t.uploadPhoto}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleFileChange}
            />
          </label>

          {currentUrl && (
            <button
              type="button"
              onClick={async () => {
                await onSelectUrl(null)
                onClose()
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-xs font-semibold text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.clear}
            </button>
          )}
        </div>

        <div className="overflow-y-auto p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          {items.length === 0 && (
            <p className="py-8 text-center text-xs text-zinc-500">
              No backgrounds in <code className="text-zinc-300">src/assets/backgrounds/</code> yet.
            </p>
          )}
          {isAvatar ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {items.map((item) => {
                const selected = resolvedCurrent === item.url
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickPreset(item)}
                    className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition ${
                      selected
                        ? 'border-white bg-white/10'
                        : 'border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-600'
                    }`}
                  >
                    <div className="relative h-16 w-16 overflow-hidden rounded-full border border-white/15">
                      <img src={item.url} alt={item.label} className="h-full w-full object-cover" />
                      {selected && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <Check className="h-5 w-5 text-white" />
                        </div>
                      )}
                    </div>
                    <span className="w-full truncate text-center text-[11px] font-medium capitalize text-zinc-300">
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {items.map((item) => {
                const selected = resolvedCurrent === item.url
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickPreset(item)}
                    className={`group relative aspect-video overflow-hidden rounded-2xl border text-left transition ${
                      selected ? 'border-white ring-2 ring-white/50' : 'border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.label}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                      <span className="truncate text-xs font-bold capitalize text-white">
                        {item.label}
                      </span>
                      {selected && <Check className="h-4 w-4 shrink-0 text-white" />}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}