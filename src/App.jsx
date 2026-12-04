import { useEffect, useState, useCallback, useRef } from 'react'
import {
  Flame,
  Vote,
  User,
  Share2,
  LogOut,
  Check,
  Sparkles,
  Bell,
  X,
  MessageCircle,
  ThumbsUp,
  MessagesSquare,
} from 'lucide-react'
import { supabase } from './lib/supabase'
import { COLOR_THEMES } from './lib/themes'
import { useLang } from './lib/i18n'
import { JFilmzEye } from './components/JFilmzLogo'
import NotificationsModal from './components/NotificationsModal'
import LoginPage from './pages/LoginPage'
import LandingPage from './pages/LandingPage'
import VotingPage from './pages/VotingPage'
import ConciergePage from './pages/ConciergePage'
import ForumPage from './pages/ForumPage'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  const { t } = useLang()
  const [tab, setTab] = useState('current')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profiles, setProfiles] = useState([])
  const [viewedProfileId, setViewedProfileId] = useState(null)
  const [clubMovies, setClubMovies] = useState([])
  const [reviews, setReviews] = useState([])
  const [votes, setVotes] = useState([])
  const [personalLogs, setPersonalLogs] = useState([])
  const [comments, setComments] = useState([])
  const [clubSettings, setClubSettings] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [forumPosts, setForumPosts] = useState([])
  const [forumComments, setForumComments] = useState([])
  const [forumUpvotes, setForumUpvotes] = useState([])
  const [openForumPostId, setOpenForumPostId] = useState(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const [bannerDismissedId, setBannerDismissedId] = useState(null)
  const [startInSignup, setStartInSignup] = useState(false)
  const [copied, setCopied] = useState(false)

  const isPreview = new URLSearchParams(window.location.search).get('preview') === '1'
  const userRef = useRef(null)
  const tabRef = useRef('current')

  const markForumSeen = useCallback(async (uid) => {
    if (!uid) return
    const nowIso = new Date().toISOString()
    setProfiles((prev) =>
      prev.map((p) => (p.id === uid ? { ...p, forum_last_seen_at: nowIso } : p))
    )
    await supabase.from('profiles').update({ forum_last_seen_at: nowIso }).eq('id', uid)
  }, [])

  const loadData = useCallback(async (verifiedUser = null) => {
    await supabase.rpc('resolve_vote_if_ready')

    const queries = [
      supabase.from('profiles').select('*').order('username'),
      supabase.from('club_movies').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*'),
      supabase.from('votes').select('*'),
      supabase.from('personal_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('review_comments').select('*'),
      supabase.from('club_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('forum_posts').select('*').order('created_at', { ascending: false }),
      supabase.from('forum_comments').select('*').order('created_at', { ascending: true }),
      supabase.from('forum_upvotes').select('*'),
    ]

    if (verifiedUser) {
      queries.push(
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', verifiedUser.id)
          .order('created_at', { ascending: false })
          .limit(25)
      )
    }

    const [p, m, r, v, l, c, s, fp, fc, fu, n] = await Promise.all(queries)

    if (p.data) {
      let profileList = p.data
      if (verifiedUser && !profileList.some((prof) => prof.id === verifiedUser.id)) {
        const fallbackName =
          verifiedUser.user_metadata?.username || verifiedUser.email?.split('@')[0] || 'Member'
        const { data: created } = await supabase
          .from('profiles')
          .upsert({ id: verifiedUser.id, username: fallbackName, accent_color: 'rose' })
          .select()
        if (created) profileList = [...profileList, ...created]
      }
      setProfiles(profileList)
    }

    if (m.data) setClubMovies(m.data)
    if (r.data) setReviews(r.data)
    if (v.data) setVotes(v.data)
    if (l.data) setPersonalLogs(l.data)
    if (c.data) setComments(c.data)
    if (s.data) setClubSettings(s.data)
    if (fp.data) setForumPosts(fp.data)
    if (fc.data) setForumComments(fc.data)
    if (fu.data) setForumUpvotes(fu.data)
    if (n?.data) setNotifications(n.data)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('join')) {
      setStartInSignup(true)
    }

    async function init() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        let activeUser = session?.user ?? null
        if (activeUser) {
          const { data: check, error } = await supabase.auth.getUser()
          if (error || !check?.user) {
            await supabase.auth.signOut()
            activeUser = null
          } else {
            activeUser = check.user
          }
        }
        setUser(activeUser)
        userRef.current = activeUser
        if (activeUser) setViewedProfileId(activeUser.id)
        if (activeUser || isPreview) {
          await loadData(activeUser)
        }
      } finally {
        setAuthLoading(false)
      }
    }

    init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null
      setUser(nextUser)
      userRef.current = nextUser
      setViewedProfileId(nextUser?.id ?? null)
      if (nextUser || isPreview) {
        loadData(nextUser)
      }
    })

    let rtTimer = null
    const channel = supabase
      .channel('jfilmz-live')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        clearTimeout(rtTimer)
        rtTimer = setTimeout(() => {
          loadData(userRef.current)
          if (tabRef.current === 'forum' && payload.table === 'forum_comments') {
            markForumSeen(userRef.current?.id)
          }
        }, 250)
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
      clearTimeout(rtTimer)
      supabase.removeChannel(channel)
    }
  }, [loadData, isPreview, markForumSeen])

  function copyInviteLink() {
    const link = `${window.location.origin}?join=1`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleTabChange(nextTab) {
    setTab(nextTab)
    tabRef.current = nextTab
    if (nextTab === 'forum' && user) {
      markForumSeen(user.id)
    }
    if (nextTab !== 'profiles') {
      setViewedProfileId(user?.id ?? profiles[0]?.id ?? null)
    }
  }

  async function handleOpenNotification(n) {
    setNotifOpen(false)
    if (!n.is_read) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', n.id)
    }
    if (n.target_tab === 'profiles' && n.target_profile_id) {
      setViewedProfileId(n.target_profile_id)
    }
    if (n.target_tab === 'forum' && n.target_post_id) {
      setOpenForumPostId(n.target_post_id)
    }
    handleTabChange(n.target_tab || 'current')
    await loadData(user)
  }

  async function handleDismissBanner(n) {
    setBannerDismissedId(n.id)
    await supabase.from('notifications').update({ is_read: true }).eq('id', n.id)
    await loadData(user)
  }

  async function handleMarkAllRead() {
    if (!user) return
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)
    await loadData(user)
  }

  async function handleClearNotifications() {
    if (!user) return
    await supabase.from('notifications').delete().eq('user_id', user.id)
    setNotifications([])
  }

  if (authLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-obsidian-glow">
        <JFilmzEye className="h-16 w-24 animate-pulse drop-shadow-[0_0_20px_rgba(220,38,38,0.6)]" />
      </div>
    )
  }

  if (!user && !isPreview) {
    return <LoginPage startInSignup={startInSignup} />
  }

  const myProfile = profiles.find((p) => p.id === user?.id) || null
  const activeViewedId = viewedProfileId || user?.id || profiles[0]?.id
  const viewedProfile = profiles.find((p) => p.id === activeViewedId) || myProfile || profiles[0]

  const ambientProfile = tab === 'profiles' ? viewedProfile : myProfile
  const ambientTheme = COLOR_THEMES[ambientProfile?.accent_color] || COLOR_THEMES.rose

  const currentWatch = clubMovies.find((m) => m.status === 'current') || null
  const pastWatches = clubMovies.filter((m) => m.status === 'watched')
  const votingCandidates = clubMovies.filter((m) => m.status === 'voting')

  const unreadNotifs = notifications.filter((n) => !n.is_read)
  const latestUnread = unreadNotifs.find((n) => n.id !== bannerDismissedId) || null

  const lastSeenMs = myProfile?.forum_last_seen_at
    ? new Date(myProfile.forum_last_seen_at).getTime()
    : 0
  const hasNewForumComments =
    Boolean(user) &&
    tab !== 'forum' &&
    forumComments.some(
      (fc) => fc.user_id !== user.id && new Date(fc.created_at).getTime() > lastSeenMs
    )

  return (
    <div
      className="min-h-dvh font-club-sans text-zinc-100 transition-colors duration-500"
      style={{
        backgroundColor: '#070709',
        backgroundImage: `radial-gradient(circle at 50% 0%, ${ambientTheme.ambientGlow} 0%, rgba(7, 7, 9, 0) 58%)`,
      }}
    >
      <header className={`sticky top-0 z-30 border-b bg-[#070709]/85 backdrop-blur-md transition-colors duration-300 ${ambientTheme.headerBorder}`}>
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-2">
          <div className="flex items-center gap-2.5">
            <JFilmzEye className="h-8 w-10 drop-shadow-[0_0_8px_rgba(220,38,38,0.45)]" />
            <div>
              <span className="font-cinema text-metallic-crimson block text-lg font-extrabold leading-none tracking-[0.14em]">
                JFILMZ
              </span>
              <span className="block whitespace-nowrap text-[7px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
                {t.subtitle}
              </span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setNotifOpen(true)}
                className="relative rounded-xl border border-zinc-800 bg-zinc-900/90 p-2 text-zinc-300 hover:border-zinc-700 hover:text-white"
                title={t.notifications}
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>
              <button
                onClick={copyInviteLink}
                className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className={`h-3.5 w-3.5 ${ambientTheme.text}`} />}
                {copied ? t.copied : t.invite}
              </button>
              <button
                onClick={() => supabase.auth.signOut()}
                className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-2 text-zinc-400 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {latestUnread && (
        <div className="mx-auto max-w-lg px-4 pt-2.5">
          <div className="flex items-center gap-2 rounded-2xl border border-red-500/35 bg-red-950/35 px-3 py-2 text-xs text-zinc-100 backdrop-blur-md">
            <button
              type="button"
              onClick={() => handleOpenNotification(latestUnread)}
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
            >
              {latestUnread.kind === 'vote' ? (
                <ThumbsUp className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              ) : (
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
              )}
              <span className="truncate font-medium">{latestUnread.message}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDismissBanner(latestUnread)}
              className="shrink-0 rounded-lg p-0.5 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-lg px-4 pt-3 pb-24">
        {tab === 'current' && (
          <LandingPage
            currentWatch={currentWatch}
            pastWatches={pastWatches}
            reviews={reviews}
            comments={comments}
            user={user}
            profiles={profiles}
            onRefresh={() => loadData(user)}
          />
        )}
        {tab === 'vote' && (
          <VotingPage
            candidates={votingCandidates}
            votes={votes}
            comments={comments}
            clubSettings={clubSettings}
            currentWatch={currentWatch}
            user={user}
            profiles={profiles}
            onRefresh={() => loadData(user)}
          />
        )}
        {tab === 'picks' && (
          <ConciergePage
            profiles={profiles}
            personalLogs={personalLogs}
            clubReviews={reviews}
            clubMovies={clubMovies}
            user={user}
            onRefresh={() => loadData(user)}
          />
        )}
        {tab === 'forum' && (
          <ForumPage
            posts={forumPosts}
            comments={forumComments}
            upvotes={forumUpvotes}
            profiles={profiles}
            user={user}
            initialPostId={openForumPostId}
            onClearInitialPost={() => setOpenForumPostId(null)}
            onRefresh={() => loadData(user)}
          />
        )}
        {tab === 'profiles' && (
          <ProfilePage
            profiles={profiles}
            personalLogs={personalLogs}
            clubReviews={reviews}
            clubMovies={clubMovies}
            comments={comments}
            forumPosts={forumPosts}
            forumComments={forumComments}
            user={user}
            selectedId={activeViewedId}
            onSelectProfile={setViewedProfileId}
            onRefresh={() => loadData(user)}
          />
        )}
      </main>

      <nav className={`fixed bottom-0 left-0 right-0 z-30 border-t bg-[#070709]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-colors duration-300 ${ambientTheme.headerBorder}`}>
        <div className="mx-auto grid max-w-lg grid-cols-5 py-2">
          <button
            onClick={() => handleTabChange('current')}
            className={`flex flex-col items-center gap-1 py-1 text-[10px] font-semibold transition ${
              tab === 'current' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <Flame className="h-5 w-5" />
            {t.navCurrent}
          </button>
          <button
            onClick={() => handleTabChange('vote')}
            className={`flex flex-col items-center gap-1 py-1 text-[10px] font-semibold transition ${
              tab === 'vote' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <Vote className="h-5 w-5" />
            {t.navVote}
          </button>
          <button
            onClick={() => handleTabChange('picks')}
            className={`flex flex-col items-center gap-1 py-1 text-[10px] font-semibold transition ${
              tab === 'picks' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            {t.navPicks}
          </button>
          <button
            onClick={() => handleTabChange('forum')}
            className={`relative flex flex-col items-center gap-1 py-1 text-[10px] font-semibold transition ${
              hasNewForumComments
                ? 'animate-pulse text-red-500 drop-shadow-[0_0_12px_rgba(239,68,68,0.95)]'
                : tab === 'forum'
                  ? ambientTheme.navActive
                  : 'text-zinc-500'
            }`}
          >
            <div className="relative">
              <MessagesSquare className="h-5 w-5" />
              {hasNewForumComments && (
                <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
              )}
            </div>
            {t.navForum}
          </button>
          <button
            onClick={() => handleTabChange('profiles')}
            className={`flex flex-col items-center gap-1 py-1 text-[10px] font-semibold transition ${
              tab === 'profiles' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <User className="h-5 w-5" />
            {t.navProfiles}
          </button>
        </div>
      </nav>

      <NotificationsModal
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        profiles={profiles}
        onOpenNotification={handleOpenNotification}
        onMarkAllRead={handleMarkAllRead}
        onClearAll={handleClearNotifications}
      />
    </div>
  )
}