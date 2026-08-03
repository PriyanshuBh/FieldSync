'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/client/api'
import type { AssociateDto } from '@/lib/client/types'

export default function AssociatesPage() {
  const [search, setSearch] = useState('')
  const [rows, setRows] = useState<AssociateDto[] | null>(null)

  const load = useCallback(async () => {
    const params = search ? `?search=${encodeURIComponent(search)}` : ''
    const res = await api<{ associates: AssociateDto[] }>(`/api/team/associates${params}`)
    if (res.ok) {
      setRows(res.data.associates)
    }
  }, [search])

  useEffect(() => {
    const t = setTimeout(() => void load(), 250)
    return () => clearTimeout(t)
  }, [load])

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#141413]">Sales Associates</h1>
          <p className="text-xs text-[#6c6a64]">Directly assigned field sales personnel</p>
        </div>
        <input
          type="search"
          placeholder="Search by associate name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs rounded-xl border border-[#e6dfd8] bg-[#faf9f5] px-4 py-2 text-sm text-[#141413] outline-none transition focus:border-[#cc785c] focus:ring-2 focus:ring-[#cc785c]/20"
        />
      </div>

      {!rows && (
        <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
          Searching associate directory...
        </div>
      )}

      {rows?.length === 0 && (
        <div className="rounded-xl border border-[#e6dfd8] bg-[#efe9de]/50 p-8 text-center text-sm text-[#6c6a64]">
          No sales associates match your search query.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {rows?.map((a) => (
          <Link
            key={a._id}
            href={`/team/associates/${a._id}`}
            className="group flex items-center justify-between rounded-xl border border-[#e6dfd8] bg-[#efe9de]/60 p-5 shadow-sm transition hover:border-[#cc785c] hover:bg-[#efe9de]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#cc785c] font-serif text-lg font-bold text-white shadow-xs">
                {a.name.charAt(0)}
              </span>
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#141413] transition group-hover:text-[#cc785c]">
                  {a.name}
                </h3>
                <p className="font-mono text-xs text-[#6c6a64]">{a.email}</p>
              </div>
            </div>
            <span className="font-mono text-xs text-[#cc785c] group-hover:underline">View History →</span>
          </Link>
        ))}
      </div>
    </main>
  )
}
