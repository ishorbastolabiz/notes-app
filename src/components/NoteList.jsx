import NoteItem from './NoteItem'

export default function NoteList({ notes, loading, onUpdate, onDelete }) {
  if (loading) return <p className="empty" role="status">Loading your notes…</p>
  if (notes.length === 0) {
    return <p className="empty">No notes yet. Add your first one above.</p>
  }

  return (
    <ul className="note-list">
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  )
}
