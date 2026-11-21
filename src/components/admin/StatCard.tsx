type StatCardProps = {
  label: string
  value: string | number
  hint?: string
}

function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="border border-champagne bg-ivory p-6">
      <dt className="text-xs uppercase tracking-[0.25em] text-ink/60">{label}</dt>
      <dd className="mt-3 font-display text-3xl">{value}</dd>
      {hint && <dd className="mt-2 text-xs text-ink/60">{hint}</dd>}
    </div>
  )
}

export default StatCard