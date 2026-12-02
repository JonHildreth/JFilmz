import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { JFilmzEye } from '../components/JFilmzLogo'

export default function LoginPage({ startInSignup = false }) {
  const [mode, setMode] = useState(startInSignup ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirm(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        if (!username.trim()) throw new Error('Pick a display name!')
        if (password.length < 6) throw new Error('Password must be at least 6 characters!')
        if (password !== confirmPassword) throw new Error('Passwords do not match!')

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

  const passwordsMismatch =
    mode === 'signup' && confirmPassword.length > 0 && password !== confirmPassword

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
            onClick={() => switchMode('login')}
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
            onClick={() => switchMode('signup')}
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
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-800 bg-[#070709] py-2.5 pl-3.5 pr-11 text-base text-white outline-none focus:border-red-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-[#070709] py-2.5 pl-3.5 pr-11 text-base text-white outline-none ${
                    passwordsMismatch
                      ? 'border-rose-500/70 focus:border-rose-500'
                      : 'border-zinc-800 focus:border-red-500'
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 hover:text-white"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordsMismatch && (
                <p className="mt-1 text-[11px] text-rose-400">Passwords do not match</p>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || passwordsMismatch}
            className="mt-1 w-full rounded-xl bg-gradient-to-b from-red-500 to-red-700 py-3 text-sm font-bold tracking-wide text-white shadow-lg shadow-red-950/60 transition hover:from-red-400 hover:to-red-600 disabled:opacity-50"
          >
            {loading ? 'Entering...' : mode === 'signup' ? 'Join Film Club' : 'Enter Club'}
          </button>
        </form>
      </div>
    </div>
  )
}