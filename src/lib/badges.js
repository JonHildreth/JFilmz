const badgeImageModules = import.meta.glob(
  '../assets/badges/*.{png,jpg,jpeg,webp,gif,svg}',
  { eager: true, import: 'default' }
)

const BADGE_IMAGES = Object.fromEntries(
  Object.entries(badgeImageModules).map(([path, url]) => {
    const base = (path.split('/').pop() || '').replace(/\.[^.]+$/, '').toLowerCase()
    return [base, url]
  })
)

export const BADGE_DEFS = [
  {
    id: 'first_frame',
    imageKey: 'first_frame',
    icon: 'clapper',
    target: 1,
    metric: 'rated',
    name: { en: 'First Frame', id: 'Frame Pertama' },
    desc: { en: 'Rate your first movie', id: 'Nilai film pertamamu' },
    title: { en: 'Newcomer', id: 'Pendatang Baru' },
  },
  {
    id: 'film_buff',
    imageKey: 'five_deep',
    icon: 'film',
    target: 5,
    metric: 'rated',
    name: { en: 'Five Deep', id: 'Lima Film' },
    desc: { en: 'Rate 5 movies', id: 'Nilai 5 film' },
    title: { en: 'Film Buff', id: 'Penggemar Film' },
  },
  {
    id: 'movie_critic',
    imageKey: 'certified_critic',
    icon: 'star',
    target: 20,
    metric: 'rated',
    name: { en: 'Certified Critic', id: 'Kritikus Klub' },
    desc: { en: 'Rate 20 movies', id: 'Nilai 20 film' },
    title: { en: 'Movie Critic', id: 'Kritikus Film' },
  },
  {
    id: 'cinema_legend',
    imageKey: 'vault_archivist',
    icon: 'award',
    target: 50,
    metric: 'rated',
    name: { en: 'Vault Archivist', id: 'Arsiparis Sinema' },
    desc: { en: 'Rate 50 movies', id: 'Nilai 50 film' },
    title: { en: 'Cinema Legend', id: 'Legenda Sinema' },
  },
  {
    id: 'tastemaker',
    imageKey: 'winning_pick',
    icon: 'trophy',
    target: 1,
    metric: 'wins',
    name: { en: 'Winning Pick', id: 'Pilihan Menang' },
    desc: { en: 'Win a club watch vote', id: 'Menangkan 1 voting klub' },
    title: { en: 'Tastemaker', id: 'Penentu Selera' },
  },
  {
    id: 'wordsmith',
    imageKey: 'sharp_pen',
    icon: 'pen',
    target: 5,
    metric: 'written',
    name: { en: 'Sharp Pen', id: 'Pena Tajam' },
    desc: { en: 'Write 5 reviews with notes', id: 'Tulis 5 ulasan film' },
    title: { en: 'Reviewer', id: 'Pengulas' },
  },
  {
    id: 'lounge_regular',
    imageKey: 'lounge_regular',
    icon: 'forum',
    target: 5,
    metric: 'forum',
    name: { en: 'Lounge Regular', id: 'Penghuni Lounge' },
    desc: { en: 'Post or comment 5 times in Forum', id: 'Buat 5 topik/komentar di Forum' },
    title: { en: 'Club Regular', id: 'Anggota Aktif' },
  },
  {
    id: 'curator',
    imageKey: 'master_curator',
    icon: 'list',
    target: 10,
    metric: 'top5',
    name: { en: 'Master Curator', id: 'Kurator Utama' },
    desc: { en: 'Fill Top 5 Movies & Top 5 Actors', id: 'Lengkapi Top 5 Film & Aktor' },
    title: { en: 'Curator', id: 'Kurator' },
  },
]

export function computeUserBadges({
  profile,
  userLogs = [],
  userClubReviews = [],
  voteWins = 0,
  forumPosts = [],
  forumComments = [],
}) {
  const uid = profile?.id
  const rated = userLogs.length + userClubReviews.length
  const written =
    userLogs.filter((l) => l.review?.trim()).length +
    userClubReviews.filter((r) => r.review?.trim() || r.notes?.trim()).length

  const forum = uid
    ? forumPosts.filter((p) => p.user_id === uid).length +
      forumComments.filter((c) => c.user_id === uid).length
    : 0

  const topMoviesCount = Array.isArray(profile?.top_5_movies) ? profile.top_5_movies.length : 0
  const topActorsCount = Array.isArray(profile?.top_5_actors) ? profile.top_5_actors.length : 0
  const top5 = Math.min(topMoviesCount, 5) + Math.min(topActorsCount, 5)

  const stats = { rated, wins: voteWins, written, forum, top5 }

  return BADGE_DEFS.map((b) => {
    const progress = Math.min(stats[b.metric] || 0, b.target)
    return {
      ...b,
      image: BADGE_IMAGES[b.imageKey] || null,
      progress,
      unlocked: (stats[b.metric] || 0) >= b.target,
    }
  })
}

export function getEquippedBadge(equippedTitle, lang = 'en') {
  if (!equippedTitle) return null
  const found = BADGE_DEFS.find(
    (b) => b.title.en === equippedTitle || b.id === equippedTitle
  )
  if (!found) {
    return { label: equippedTitle, image: null }
  }
  return {
    label: found.title[lang] || found.title.en,
    image: BADGE_IMAGES[found.imageKey] || null,
  }
}

export function getEquippedTitleLabel(equippedTitle, lang = 'en') {
  return getEquippedBadge(equippedTitle, lang)?.label || null
}