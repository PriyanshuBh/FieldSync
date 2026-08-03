'use client'

import { api } from '@/lib/client/api'

export function LogoutButton() {
  return (
    <button
      type="button"
      className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64] transition hover:text-[#cc785c]"
      onClick={async () => {
        await api('/api/auth/logout', { method: 'POST' })
        window.location.assign('/login')
      }}
    >
      Sign out
    </button>
  )
}
