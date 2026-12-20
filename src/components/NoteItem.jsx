import { useState } from 'react'
import NoteForm from './NoteForm'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export default function NoteItem({ note, onUpdate, onDelete }) {
  const [mode, setMode] = useState('view') // 'view', 'edit' or 'confirm'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSave(values) {
    const problem = await onUpdate(note.id, values)
    if (!problem) setMode('view')
    return problem
  }

  async function handleDelete() {
    setBusy(true)
    setError('')
    const problem = await onDelete(note.id)
    // When it works, this note disappears from the list.
    if (problem) {
      setError(problem)
      setBusy(false)
    }
  }

  function cancelDelete() {
    setError('')
    setMode('view')
  }

  if (mode === 'edit') {
    return (
      <li className="card">
        <NoteForm note={note} onSave={handleSave} onCancel={() => setMode('view')} />
      </li>
    )
  }

  return (
    <li className="card note">
      <h2>{note.title}</h2>
      {note.body && <p className="note-body">{note.body}</p>}
      {error && <p className="alert" role="alert">{error}</p>}

      <div className="note-footer">
        {mode === 'confirm' ? (
          <>
            <span>Delete this note?</span>
            <div className="actions">
              <button className="button danger" type="button" onClick={handleDelete} disabled={busy}>
                {busy ? 'Deleting…' : 'Delete'}
              </button>
              <button className="button" type="button" onClick={cancelDelete} disabled={busy} autoFocus>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <time dateTime={note.created_at}>{dateFormat.format(new Date(note.created_at))}</time>
            <div className="actions">
              <button
                className="button"
                type="button"
                aria-label={`Edit ${note.title}`}
                onClick={() => setMode('edit')}
              >
                Edit
              </button>
              <button
                className="button"
                type="button"
                aria-label={`Delete ${note.title}`}
                onClick={() => setMode('confirm')}
              >
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </li>
  )
}
