export const POOR_ACCURACY_M = 100

export function AccuracyBadge({ accuracy }: { accuracy?: number }) {
  if (accuracy === undefined) {
    return null
  }
  const poor = accuracy > POOR_ACCURACY_M
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] ${
        poor
          ? 'border border-[#e8a55a]/30 bg-[#e8a55a]/15 text-[#a9583e]'
          : 'border border-[#e6dfd8] bg-[#efe9de] text-[#6c6a64]'
      }`}
    >
      <span>±{accuracy}m</span>
      {poor && <span className="font-sans font-medium">(low accuracy)</span>}
    </span>
  )
}
