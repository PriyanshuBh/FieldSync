'use client'

import { useState } from 'react'
import { api } from '@/lib/client/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    if (!res.ok) {
      setError(res.message)
      setBusy(false)
      return
    }
    window.location.assign('/')
  }

  function fillCreds(demoEmail: string) {
    setEmail(demoEmail)
    setPassword('Password123!')
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2">
            {/* Spike-mark logo */}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#141413] text-[#faf9f5] font-serif text-lg font-bold">
              ✴
            </span>
            <span className="font-serif text-2xl tracking-tight text-[#141413]">FieldSync</span>
          </div>
          <h1 className="font-serif text-4xl text-[#141413] tracking-tight">Field Activity Tracker</h1>
          <p className="text-sm text-[#6c6a64]">Sign in to access your day session or branch management</p>
        </div>

        {/* Login Card */}
        <div className="rounded-xl border border-[#e6dfd8] bg-[#efe9de]/60 p-6 md:p-8 shadow-sm backdrop-blur-sm">
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Email address</label>
              <input
                type="email"
                required
                placeholder="name@fieldsync.test"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#141413] outline-none transition focus:border-[#cc785c] focus:ring-2 focus:ring-[#cc785c]/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#141413] outline-none transition focus:border-[#cc785c] focus:ring-2 focus:ring-[#cc785c]/20"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-[#c64545]/20 bg-[#c64545]/10 p-3 text-xs font-medium text-[#c64545]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-[#cc785c] py-3 text-sm font-semibold text-white transition hover:bg-[#a9583e] active:scale-[0.99] disabled:opacity-50"
            >
              {busy ? 'Signing in…' : 'Sign in to Account'}
            </button>
          </form>
        </div>

        {/* Product Mockup Card Dark for Test Credentials */}
        <div className="overflow-hidden rounded-xl border border-[#252320] bg-[#181715] p-5 text-[#faf9f5] shadow-md">
          <div className="mb-3 flex items-center justify-between border-b border-[#252320] pb-2 text-xs text-[#a09d96]">
            <span className="font-mono text-[#5db8a6]">demo_credentials.json</span>
            <span className="rounded-full bg-[#cc785c]/20 px-2 py-0.5 font-mono text-[10px] text-[#cc785c]">
              Click to Auto-fill
            </span>
          </div>
          <div className="space-y-2 font-mono text-xs">
            <div
              onClick={() => fillCreds('priya@fieldsync.test')}
              className="group flex cursor-pointer items-center justify-between rounded p-2 transition hover:bg-[#252320]"
            >
              <div>
                <span className="text-[#e8a55a]">branch_head:</span> <span className="text-[#faf9f5]">priya@fieldsync.test</span>
              </div>
              <span className="text-[11px] text-[#a09d96] opacity-0 transition group-hover:opacity-100">fill →</span>
            </div>
            <div
              onClick={() => fillCreds('asha@fieldsync.test')}
              className="group flex cursor-pointer items-center justify-between rounded p-2 transition hover:bg-[#252320]"
            >
              <div>
                <span className="text-[#5db8a6]">associate_1:</span> <span className="text-[#faf9f5]">asha@fieldsync.test</span>
              </div>
              <span className="text-[11px] text-[#a09d96] opacity-0 transition group-hover:opacity-100">fill →</span>
            </div>
            <div
              onClick={() => fillCreds('ravi@fieldsync.test')}
              className="group flex cursor-pointer items-center justify-between rounded p-2 transition hover:bg-[#252320]"
            >
              <div>
                <span className="text-[#5db8a6]">associate_2:</span> <span className="text-[#faf9f5]">ravi@fieldsync.test</span>
              </div>
              <span className="text-[11px] text-[#a09d96] opacity-0 transition group-hover:opacity-100">fill →</span>
            </div>
          </div>
          <div className="mt-3 border-t border-[#252320] pt-2 text-[11px] text-[#a09d96]">
            Password for all test accounts: <code className="text-[#e8a55a]">Password123!</code>
          </div>
        </div>
      </div>
    </main>
  )
}
