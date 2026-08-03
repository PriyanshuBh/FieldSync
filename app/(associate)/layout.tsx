import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LogoutButton } from '@/components/LogoutButton'
import { requireRole } from '@/lib/auth/session'

export default async function AssociateLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    redirect(auth.error === 'forbidden' ? '/team' : '/login')
  }
  return (
    <div className="mx-auto min-h-dvh max-w-lg bg-[#faf9f5]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e6dfd8] bg-[#faf9f5]/90 px-4 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#141413] text-[#faf9f5] font-serif text-xs font-bold">
            ✴
          </span>
          <span className="font-serif text-lg tracking-tight font-medium text-[#141413]">FieldSync</span>
        </div>

        <nav className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">
          <Link href="/day" className="transition hover:text-[#cc785c]">
            Today
          </Link>
          <Link href="/history" className="transition hover:text-[#cc785c]">
            History
          </Link>
        </nav>

        <LogoutButton />
      </header>

      {/* Main Content Area */}
      <div className="p-4 md:p-6">{children}</div>
    </div>
  )
}
