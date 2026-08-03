import { redirect } from 'next/navigation'
import { requireAuth } from '@/lib/auth/session'

export default async function Home() {
  const auth = await requireAuth()
  if (!auth.ok) {
    redirect('/login')
  }
  redirect(auth.auth.role === 'associate' ? '/day' : '/team')
}
