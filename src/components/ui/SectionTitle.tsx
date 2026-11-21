type SectionTitleProps = {
  eyebrow?: string
  title: string
  onDark?: boolean
  align?: 'left' | 'center'
}

function SectionTitle({
  eyebrow,
  title,
  onDark = false,
  align = 'left',
}: SectionTitleProps) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      {eyebrow && (
        <p
          className={`text-xs uppercase tracking-[0.4em] ${
            onDark ? 'text-gold' : 'text-ink/60'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2 className="mt-4 text-4xl leading-tight md:text-5xl">{title}</h2>
    </div>
  )
}

export default SectionTitle