import { describe, expect, it } from 'vitest'
import {
  buildShareUrl,
  decodeCallSheetFromHash,
  encodeCallSheetToHash,
  extractShareTokenFromHash,
} from '@/lib/sharing'
import { createSampleCallSheet } from '@/lib/sampleData'

describe('URL hash sharing', () => {
  it('round-trips a call sheet including UTF-8 characters safely', () => {
    const sample = createSampleCallSheet()
    sample.shootDetails.productionName = 'Café Noir — Day 4 (Édition)'
    sample.cast.push({
      id: 'cast_utf8',
      actorName: 'José Álvarez',
      characterName: 'Inés',
      callTime: '07:00',
    })

    const url = buildShareUrl(sample, 'https://callsheet.example')
    expect(url.startsWith('https://callsheet.example/#s=')).toBe(true)

    const hash = url.slice(url.indexOf('#'))
    const decoded = decodeCallSheetFromHash(hash)

    expect(decoded.ok).toBe(true)
    if (decoded.ok) {
      expect(decoded.data.shootDetails.productionName).toBe(
        'Café Noir — Day 4 (Édition)',
      )
      expect(decoded.data.cast.some((c) => c.actorName === 'José Álvarez')).toBe(
        true,
      )
    }
  })

  it('handles missing or truncated share hashes safely', () => {
    expect(extractShareTokenFromHash('')).toBeNull()
    expect(extractShareTokenFromHash('#other=123')).toBeNull()
    expect(extractShareTokenFromHash('#s=')).toBe('')

    const emptyRes = decodeCallSheetFromHash('#s=')
    expect(emptyRes.ok).toBe(false)

    const corruptRes = decodeCallSheetFromHash('#s=not_valid_base64!!!')
    expect(corruptRes.ok).toBe(false)
  })

  it('rejects valid base64url payloads with invalid call sheet schema', () => {
    const sample = createSampleCallSheet()
    const validToken = encodeCallSheetToHash(sample)
    expect(validToken.length).toBeGreaterThan(20)

    const invalidPayloadBytes = new TextEncoder().encode(
      JSON.stringify({ v: 1, shootDetails: { productionName: '' } }),
    )
    const invalidToken = btoa(String.fromCharCode(...invalidPayloadBytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')

    const decoded = decodeCallSheetFromHash(`#s=${invalidToken}`)
    expect(decoded.ok).toBe(false)
  })
})
