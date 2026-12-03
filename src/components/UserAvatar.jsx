import { resolveMediaUrl } from '../lib/themes'

export default function UserAvatar({ profile, size = 'sm', className = '' }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-2xl',
  }

  const avatarSrc = resolveMediaUrl(profile?.avatar_url, 'avatar')

  if (avatarSrc) {
    return (
      <img
        src={avatarSrc}
        alt={profile.username}
        className={`shrink-0 rounded-full border border-white/15 object-cover ${sizes[size]} ${className}`}
      />
    )
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-zinc-800 font-bold text-zinc-200 ${sizes[size]} ${className}`}
    >
      {profile?.username?.charAt(0).toUpperCase() || '?'}
    </div>
  )
}