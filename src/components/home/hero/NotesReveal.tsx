type NotesRevealProps = {
  visible: boolean
}

const notes = [
  {
    title: 'Top notes',
    items: ['Bergamot', 'Pink Pepper'],
    position: 'lg:absolute lg:left-0 lg:top-[10%]',
  },
  {
    title: 'Heart notes',
    items: ['Rose', 'Jasmine'],
    position: 'lg:absolute lg:right-0 lg:top-[40%] lg:text-right',
  },
  {
    title: 'Base notes',
    items: ['Vanilla', 'Musk', 'Amber'],
    position: 'lg:absolute lg:bottom-[8%] lg:left-4',
  },
]

function NotesReveal({ visible }: NotesRevealProps) {
  return (
    <div className="mt-10 space-y-8 lg:mt-0 lg:space-y-0">
      {notes.map((note, index) => (
        <div
          key={note.title}
          aria-hidden={!visible}
          className={`transition-all duration-1000 ease-out ${note.position} ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
          style={{ transitionDelay: visible ? `${index * 300}ms` : '0ms' }}
        >
          <h3 className="font-sans text-[0.65rem] uppercase tracking-[0.4em] text-gold">
            {note.title}
          </h3>
          <p className="mt-2 font-display text-2xl text-cream">
            {note.items.join(', ')}
          </p>
        </div>
      ))}
    </div>
  )
}

export default NotesReveal