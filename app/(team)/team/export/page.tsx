'use client'

import { useState } from 'react'

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function ExportPage() {
  const [month, setMonth] = useState(currentMonth())

  return (
    <main className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141413]">Monthly Reimbursement Export</h1>
        <p className="text-xs text-[#6c6a64]">Generate HR-ready CSV distance audit for fuel reimbursement</p>
      </div>

      <div className="space-y-6 rounded-xl border border-[#e6dfd8] bg-[#efe9de]/60 p-6 md:p-8 shadow-sm">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Select Target Month</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="block w-full max-w-xs rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-4 py-2.5 font-mono text-sm text-[#141413] outline-none transition focus:border-[#cc785c] focus:ring-2 focus:ring-[#cc785c]/20"
          />
        </div>

        <div className="rounded-lg border border-[#e6dfd8] bg-[#faf9f5] p-4 text-xs text-[#3d3d3a] space-y-2">
          <div className="font-semibold text-[#141413]">CSV Columns Included:</div>
          <ul className="list-disc pl-5 space-y-1 font-mono text-[11px] text-[#6c6a64]">
            <li>Associate Name & Email</li>
            <li>Days Worked (distinct IST dates)</li>
            <li>Total Distance Travelled (km)</li>
            <li>Auto-Closed Sessions Warning Count</li>
          </ul>
        </div>

        <a
          href={`/api/team/export?month=${month}`}
          download
          className="inline-flex items-center gap-2 rounded-xl bg-[#cc785c] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a9583e] active:scale-[0.99]"
        >
          <span>Download Fuel Reimbursement CSV ({month})</span>
          <span>↓</span>
        </a>
      </div>
    </main>
  )
}
