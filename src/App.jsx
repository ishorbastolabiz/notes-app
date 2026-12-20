import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import NoteForm from './components/NoteForm'
import NoteList from './components/NoteList'

const NOT_FOUND = 'This note could not be found. Refresh the page and try again.'

export default function App() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Runs once with the saved session, then again on every log in and log out.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (!ready) return <p className="empty" role="status">Loading…</p>
  if (!session) return <Auth />

  // The key gives each user a fresh page, so notes never carry over between accounts.
  return <Notes key={session.user.id} email={session.user.email} />
}

function Notes({ email }) {
  const [notes, setNotes] = useState([])
  const [status, setStatus] = useState('loading') // 'loading', 'ready' or 'failed'
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadNotes() {
      // Row Level Security makes the database return only this user's notes.
      const { data, error } = await supabase
        .from('notes')
        .select('id, title, body, created_at')
        .order('created_at', { ascending: false })

      if (ignore) return
      if (error) {
        setError(`Could not load your notes: ${error.message}`)
        setStatus('failed')
      } else {
        setNotes(data)
        setStatus('ready')
      }
    }

    loadNotes()
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setError('')
    setStatus('loading')
    setAttempt((current) => current + 1)
  }

  async function addNote(values) {
    const { data, error } = await supabase
      .from('notes')
      .insert(values)
      .select('id, title, body, created_at')
      .single()
    if (error) return error.message

    setNotes((current) => [data, ...current])
    return null
  }

  async function updateNote(id, values) {
    const { data, error } = await supabase
      .from('notes')
      .update(values)
      .eq('id', id)
      .select('id, title, body, created_at')
    if (error) return error.message
    if (data.length === 0) return NOT_FOUND

    setNotes((current) => current.map((note) => (note.id === id ? data[0] : note)))
    return null
  }

  async function deleteNote(id) {
    const { data, error } = await supabase.from('notes').delete().eq('id', id).select('id')
    if (error) return error.message
    if (data.length === 0) return NOT_FOUND

    setNotes((current) => current.filter((note) => note.id !== id))
    return null
  }

  async function logOut() {
    setError('')
    // 'local' logs out this browser only, not the user's other devices.
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) setError(`Could not log out: ${error.message}`)
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="email" title={email}>{email}</span>
          <button className="button" type="button" onClick={logOut}>Log out</button>
        </div>
      </header>

      <main className="page">
        <h1>Notes</h1>
        {error && <p className="alert" role="alert">{error}</p>}

        {status === 'failed' ? (
          <button className="button" type="button" onClick={retry}>Try again</button>
        ) : (
          <>
            {status === 'ready' && (
              <section className="card" aria-label="New note">
                <NoteForm onSave={addNote} />
              </section>
            )}
            <NoteList
              notes={notes}
              loading={status === 'loading'}
              onUpdate={updateNote}
              onDelete={deleteNote}
            />
          </>
        )}
      </main>
    </>
  )
}
