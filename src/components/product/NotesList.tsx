import type { ProductNotes } from '../../types'

type NotesListProps = {
  notes: ProductNotes
}

const groups: { key: keyof ProductNotes; title: string; hint: string }[] = [
  { key: 'top', title: 'Top notes', hint: 'What you notice first' },
  { key: 'heart', title: 'Heart notes', hint: 'The character that emerges' },
  { key: 'base', title: 'Base notes', hint: 'What lingers longest' },
]

function NotesList({ notes }: NotesListProps) {
  return (
    <dl className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
      {groups.map((group) => (
        <div key={group.key} className="border-t border-ink/20 pt-6">
          <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
            {group.title}
          </dt>
          <dd className="mt-3 font-display text-2xl">
            {notes[group.key].join(', ')}
          </dd>
          <dd className="mt-2 text-sm text-ink/70">{group.hint}</dd>
        </div>
      ))}
    </dl>
  )
}

export default NotesList