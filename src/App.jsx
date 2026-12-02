import { useEffect, useState, useCallback, useRef } from 'react'
import { Flame, Vote, User, Share2, LogOut, Check, Sparkles } from 'lucide-react'
import { supabase } from './lib/supabase'
import { COLOR_THEMES } from './lib/themes'
import { JFilmzEye } from './components/JFilmzLogo'
import LoginPage from './pages/LoginPage'
import LandingPage from './pages/LandingPage'
import VotingPage from './pages/VotingPage'
import ProfilePage from './pages/ProfilePage'
import ConciergePage from './pages/ConciergePage'

export default function App() {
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
  const [startInSignup, setStartInSignup] = useState(false)
  const [copied, setCopied] = useState(false)

  const isPreview = new URLSearchParams(window.location.search).get('preview') === '1'
  const userRef = useRef(null)

  const loadData = useCallback(async (verifiedUser = null) => {
    await supabase.rpc('resolve_vote_if_ready')

    const [p, m, r, v, l, c, s] = await Promise.all([
      supabase.from('profiles').select('*').order('username'),
      supabase.from('club_movies').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*'),
      supabase.from('votes').select('*'),
      supabase.from('personal_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('review_comments').select('*'),
      supabase.from('club_settings').select('*').eq('id', 1).maybeSingle(),
    ])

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
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        clearTimeout(rtTimer)
        rtTimer = setTimeout(() => {
          loadData(userRef.current)
        }, 250)
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
      clearTimeout(rtTimer)
      supabase.removeChannel(channel)
    }
  }, [loadData, isPreview])

  function copyInviteLink() {
    const link = `${window.location.origin}?join=1`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleTabChange(nextTab) {
    setTab(nextTab)
    if (nextTab !== 'profiles') {
      setViewedProfileId(user?.id ?? profiles[0]?.id ?? null)
    }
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

  return (
    <div
      className="min-h-dvh font-club-sans text-zinc-100 transition-colors duration-500"
      style={{
        backgroundColor: '#070709',
        backgroundImage: `radial-gradient(circle at 50% 0%, ${ambientTheme.ambientGlow} 0%, rgba(7, 7, 9, 0) 58%)`,
      }}
    >
      <header className={`sticky top-0 z-30 border-b bg-[#070709]/85 backdrop-blur-md transition-colors duration-300 ${ambientTheme.headerBorder}`}>
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <JFilmzEye className="h-8 w-10 drop-shadow-[0_0_8px_rgba(220,38,38,0.45)]" />
            <div>
              <span className="font-cinema text-metallic-crimson block text-lg font-extrabold leading-none tracking-[0.14em]">
                JFILMZ
              </span>
              <span className="block text-[8px] font-medium tracking-[0.22em] text-zinc-500 uppercase">
                Film Club • Exclusive Access
              </span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <button
                onClick={copyInviteLink}
                className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className={`h-3.5 w-3.5 ${ambientTheme.text}`} />}
                {copied ? 'Copied!' : 'Invite'}
              </button>
              <button
                onClick={() => supabase.auth.signOut()}
                className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-2 text-zinc-400 hover:text-white"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-5 pb-24">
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
            clubSettings={clubSettings}
            currentWatch={currentWatch}
            user={user}
            profiles={profiles}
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
            user={user}
            selectedId={activeViewedId}
            onSelectProfile={setViewedProfileId}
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
      </main>

      <nav className={`fixed bottom-0 left-0 right-0 z-30 border-t bg-[#070709]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-colors duration-300 ${ambientTheme.headerBorder}`}>
        <div className="mx-auto grid max-w-lg grid-cols-4 py-2">
          <button
            onClick={() => handleTabChange('current')}
            className={`flex flex-col items-center gap-1 py-1 text-[11px] font-semibold transition ${
              tab === 'current' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <Flame className="h-5 w-5" />
            Current
          </button>
          <button
            onClick={() => handleTabChange('vote')}
            className={`flex flex-col items-center gap-1 py-1 text-[11px] font-semibold transition ${
              tab === 'vote' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <Vote className="h-5 w-5" />
            Vote
          </button>
          <button
            onClick={() => handleTabChange('picks')}
            className={`flex flex-col items-center gap-1 py-1 text-[11px] font-semibold transition ${
              tab === 'picks' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            Picks
          </button>
          <button
            onClick={() => handleTabChange('profiles')}
            className={`flex flex-col items-center gap-1 py-1 text-[11px] font-semibold transition ${
              tab === 'profiles' ? ambientTheme.navActive : 'text-zinc-500'
            }`}
          >
            <User className="h-5 w-5" />
            Profiles
          </button>
        </div>
      </nav>
    </div>
  )
}