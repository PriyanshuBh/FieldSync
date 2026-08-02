import { TOKEN_COOKIE } from '@/lib/auth/session'
import { handler, ok } from '@/lib/http/respond'

export const POST = handler(async () => {
  const res = ok({ loggedOut: true })
  res.cookies.set(TOKEN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
})
