import { useState } from 'react'
import { X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { JFilmzEye } from './JFilmzLogo'

export default function AuthModal({ isOpen, onClose, startInSignup = false }) {
  const [mode, setMode] = useState(startInSignup ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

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
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl border border-red-950/60 bg-gradient-to-b from-[#120b0d] to-[#09090b] p-6 shadow-2xl shadow-red-950/30">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <JFilmzEye className="h-7 w-9" />
            <div>
              <h2 className="font-cinema text-metallic-crimson text-base font-bold tracking-wider">
                {mode === 'signup' ? 'JOIN JFILMZ' : 'EXCLUSIVE ACCESS'}
              </h2>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Your Name / Nickname</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Josh"
                className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-base text-white outline-none focus:border-red-500"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-zinc-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-base text-white outline-none focus:border-red-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-zinc-800 bg-[#070709] px-3 py-2.5 text-base text-white outline-none focus:border-red-500"
              required
            />
          </div>

          {error && <p className="rounded-lg bg-red-500/15 p-2 text-xs text-red-300">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-b from-red-500 to-red-700 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition hover:from-red-400 hover:to-red-600 disabled:opacity-50"
          >
            {loading ? 'Loading...' : mode === 'signup' ? 'Create Profile' : 'Enter Club'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-zinc-400">
          {mode === 'login' ? (
            <button onClick={() => setMode('signup')} className="hover:text-white">
              New here? <span className="text-red-400 underline">Create profile</span>
            </button>
          ) : (
            <button onClick={() => setMode('login')} className="hover:text-white">
              Already a member? <span className="text-red-400 underline">Sign in</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}