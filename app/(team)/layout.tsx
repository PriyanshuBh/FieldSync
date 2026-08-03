import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LogoutButton } from '@/components/LogoutButton'
import { requireRole } from '@/lib/auth/session'

export default async function TeamLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireRole('branch_head')
  if (!auth.ok) {
    redirect(auth.error === 'forbidden' ? '/day' : '/login')
  }
  return (
    <div className="mx-auto min-h-dvh max-w-6xl bg-[#faf9f5]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#e6dfd8] bg-[#faf9f5]/90 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141413] text-[#faf9f5] font-serif text-sm font-bold">
            ✴
          </span>
          <span className="font-serif text-xl tracking-tight font-medium text-[#141413]">FieldSync</span>
          <span className="rounded-full border border-[#e6dfd8] bg-[#efe9de] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#6c6a64]">
            Branch Head
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5 md:gap-2">
          <Link
            href="/team"
            className="rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#3d3d3a] transition hover:bg-[#efe9de] hover:text-[#141413]"
          >
            Team Activity
          </Link>
          <Link
            href="/team/distances"
            className="rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#3d3d3a] transition hover:bg-[#efe9de] hover:text-[#141413]"
          >
            Distances
          </Link>
          <Link
            href="/team/associates"
            className="rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#3d3d3a] transition hover:bg-[#efe9de] hover:text-[#141413]"
          >
            Associates
          </Link>
          <Link
            href="/team/export"
            className="rounded-md bg-[#cc785c] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#a9583e]"
          >
            Monthly Export
          </Link>
        </nav>

        <LogoutButton />
      </header>

      {/* Main Content Area */}
      <div className="p-6 md:p-8">{children}</div>
    </div>
  )
}
