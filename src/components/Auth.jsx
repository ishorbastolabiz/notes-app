import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const isSignUp = mode === 'signup'

  function switchMode() {
    setMode(isSignUp ? 'login' : 'signup')
    setError('')
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
    } else if (!data.session) {
      // Sign-up worked, but Supabase wants the email confirmed first.
      setMessage(
        'Check your email for a confirmation link, then log in. Already have an account? Just log in.',
      )
      setMode('login')
      setPassword('')
    }
    // On success App notices the new session and shows the notes.
    setBusy(false)
  }

  return (
    <main className="auth">
      <div className="card">
        <h1>{isSignUp ? 'Create your account' : 'Log in to Notes'}</h1>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error && <p className="alert" role="alert">{error}</p>}
          {message && <p className="notice" role="status">{message}</p>}

          <button className="button primary" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isSignUp ? 'Sign up' : 'Log in'}
          </button>
        </form>

        <p className="switch">
          {isSignUp ? 'Already have an account?' : 'New here?'}{' '}
          <button className="link" type="button" onClick={switchMode} disabled={busy}>
            {isSignUp ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </div>
    </main>
  )
}
