import { afterEach, describe, expect, it, vi } from 'vitest'
import { osrmProvider } from '@/lib/distance/osrm'

const FROM = { lat: 17.4483, lng: 78.3915 }
const TO = { lat: 17.4401, lng: 78.3489 }

afterEach(() => vi.unstubAllGlobals())

describe('osrmProvider', () => {
  it('parses distance (metres→km) and geometry from a successful response', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      expect(String(url)).toContain('78.3915,17.4483;78.3489,17.4401') // lng,lat order
      return new Response(JSON.stringify({ code: 'Ok', routes: [{ distance: 5230, geometry: 'abc' }] }))
    }))
    const result = await osrmProvider.getRoute(FROM, TO)
    expect(result).toEqual({ ok: true, km: 5.23, geometry: 'abc' })
  })
  it('fails cleanly on HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('rate limited', { status: 429 })))
    const result = await osrmProvider.getRoute(FROM, TO)
    expect(result).toMatchObject({ ok: false })
  })
  it('fails cleanly when OSRM returns no route', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ code: 'NoRoute' }))))
    const result = await osrmProvider.getRoute(FROM, TO)
    expect(result).toMatchObject({ ok: false })
  })
  it('fails cleanly when fetch rejects (network/timeout)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('aborted') }))
    const result = await osrmProvider.getRoute(FROM, TO)
    expect(result).toMatchObject({ ok: false, error: 'aborted' })
  })
})
