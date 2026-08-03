import type { SegmentDto, TimelineEntryDto } from '@/lib/client/types'
import { fmtKm, fmtTime } from '@/lib/client/format'
import { AccuracyBadge } from './AccuracyBadge'

const LABEL: Record<TimelineEntryDto['type'], string> = {
  start: 'Day Started',
  activity: 'Client Meeting',
  end: 'Day Ended',
}

/** Ordered day timeline. segments[i] is the leg arriving at entries[i + 1] (absent for auto-closed ends). */
export function Timeline({ entries, segments }: { entries: TimelineEntryDto[]; segments: SegmentDto[] }) {
  return (
    <div className="relative space-y-0 before:absolute before:left-[17px] before:top-3 before:bottom-3 before:w-[2px] before:bg-[#e6dfd8]">
      {entries.map((entry, i) => (
        <div key={`${entry.type}-${entry.at}-${i}`} className="relative flex items-start gap-4 pb-6 last:pb-0">
          {/* Node Icon Marker */}
          <div
            className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
              entry.type === 'start'
                ? 'border-[#141413] bg-[#141413] text-[#faf9f5]'
                : entry.type === 'end'
                ? 'border-[#3d3d3a] bg-[#3d3d3a] text-[#faf9f5]'
                : 'border-[#cc785c] bg-[#faf9f5] text-[#cc785c]'
            }`}
          >
            {entry.type === 'start' ? 'S' : entry.type === 'end' ? 'E' : 'M'}
          </div>

          {/* Timeline Content Card */}
          <div className="flex-1 space-y-2 rounded-xl border border-[#e6dfd8] bg-[#efe9de]/50 p-4 shadow-sm backdrop-blur-sm">
            {/* Travel segment banner if arriving leg exists */}
            {i > 0 && segments[i - 1] && (
              <div className="flex items-center gap-2 border-b border-[#e6dfd8] pb-2 font-mono text-xs text-[#6c6a64]">
                <span className="text-[#cc785c]">↓ Leg {i}:</span>
                <span className="font-semibold text-[#141413]">{fmtKm(segments[i - 1].distanceKm)}</span>
                <span className="rounded bg-[#e8e0d2] px-1.5 py-0.2 text-[10px] text-[#3d3d3a]">
                  {segments[i - 1].provider === 'haversine' ? 'straight-line' : 'OSRM road'}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-semibold text-[#141413]">
                {LABEL[entry.type]}
                {entry.leadName && <span className="font-normal text-[#3d3d3a]"> — {entry.leadName}</span>}
              </h3>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#6c6a64]">{fmtTime(entry.at)}</span>
                <AccuracyBadge accuracy={entry.point.accuracy} />
              </div>
            </div>

            {entry.notes && (
              <p className="rounded-lg bg-[#faf9f5] p-3 text-sm text-[#3d3d3a] border border-[#e6dfd8]">
                {entry.notes}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
