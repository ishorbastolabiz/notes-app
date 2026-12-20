import { useState } from 'react'

// Used for both adding and editing. Pass `note` to edit an existing one.
// `onSave` returns an error message, or null when the save worked.
export default function NoteForm({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Give your note a title.')
      return
    }

    setBusy(true)
    setError('')
    const problem = await onSave({ title: title.trim(), body: body.trim() })
    setBusy(false)

    if (problem) {
      setError(problem)
    } else if (!note) {
      setTitle('')
      setBody('')
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={busy}
          autoFocus={Boolean(note)}
          required
        />
      </label>
      <label>
        Note
        <textarea
          rows={note ? 6 : 3}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          disabled={busy}
        />
      </label>

      {error && <p className="alert" role="alert">{error}</p>}

      <div className="actions">
        <button className="button primary" type="submit" disabled={busy}>
          {busy ? 'Saving…' : note ? 'Save changes' : 'Add note'}
        </button>
        {onCancel && (
          <button className="button" type="button" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
