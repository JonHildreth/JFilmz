import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { JFilmzEye } from '../components/JFilmzLogo'

export default function LoginPage({ startInSignup = false }) {
  const [mode, setMode] = useState(startInSignup ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        if (!username.trim()) throw new Error('Pick a display name!')
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username: username.trim() } },
        })
        if (signUpError) throw signUpError
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (signInError) throw signInError
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-obsidian-glow px-5 py-10 font-club-sans text-zinc-100">
      {/* Centered Logo Hero */}
      <div className="mb-8 flex flex-col items-center text-center">
        <JFilmzEye className="mb-3 h-20 w-28 drop-shadow-[0_0_25px_rgba(220,38,38,0.55)]" />
        <h1 className="font-cinema text-metallic-crimson text-4xl font-extrabold tracking-[0.18em]">
          JFILMZ
        </h1>
        <p className="mt-1 text-[10px] font-medium tracking-[0.28em] text-zinc-400 uppercase">
          Film Club &nbsp;|&nbsp; Exclusive Access
        </p>
      </div>

      {/* Login / Create Profile Card */}
      <div className="w-full max-w-sm rounded-3xl border border-red-950/60 bg-gradient-to-b from-[#130a0d] to-[#08080a] p-6 shadow-2xl shadow-red-950/30">
        <div className="mb-5 grid grid-cols-2 rounded-xl border border-zinc-800/80 bg-[#070709] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'login'
                ? 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'signup'
                ? 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Create Profile
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Your Name / Nickname
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Josh"
                className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5 text-base text-white outline-none focus:border-red-500"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5 text-base text-white outline-none focus:border-red-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3.5 py-2.5 text-base text-white outline-none focus:border-red-500"
              required
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full rounded-xl bg-gradient-to-b from-red-500 to-red-700 py-3 text-sm font-bold tracking-wide text-white shadow-lg shadow-red-950/60 transition hover:from-red-400 hover:to-red-600 disabled:opacity-50"
          >
            {loading ? 'Entering...' : mode === 'signup' ? 'Join Film Club' : 'Enter Club'}
          </button>
        </form>
      </div>
    </div>
  )
}