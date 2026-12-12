import { describe, expect, it } from 'vitest'
import { formatDateDisplay, formatTimeDisplay } from '@/lib/formatting'
import {
  hasValidationErrors,
  isValidISODate,
  isValidTime24,
  validateCallSheetData,
  validateCastInput,
  validateSceneInput,
  validateShootDetails,
} from '@/lib/validation'

describe('validation and formatting', () => {
  it('validates 24-hour times and ISO calendar dates strictly', () => {
    expect(isValidTime24('06:30')).toBe(true)
    expect(isValidTime24('23:59')).toBe(true)
    expect(isValidTime24('24:00')).toBe(false)
    expect(isValidTime24('6:30')).toBe(false)

    expect(isValidISODate('2026-12-12')).toBe(true)
    expect(isValidISODate('2026-02-30')).toBe(false)
    expect(isValidISODate('12/12/2026')).toBe(false)
  })

  it('formats dates and 24-hour times for production readability', () => {
    expect(formatTimeDisplay('00:05')).toBe('12:05 AM')
    expect(formatTimeDisplay('06:30')).toBe('6:30 AM')
    expect(formatTimeDisplay('12:00')).toBe('12:00 PM')
    expect(formatTimeDisplay('15:45')).toBe('3:45 PM')
    expect(formatDateDisplay('2026-12-12')).toBe('Saturday, December 12, 2026')
  })

  it('reports field-level errors for invalid shoot, scene, and cast inputs', () => {
    const shootErrs = validateShootDetails({
      productionName: '   ',
      shootDate: '2026-02-31',
      location: '',
      generalCallTime: '99:99',
      productionNotes: '',
    })
    expect(shootErrs.productionName).toBeDefined()
    expect(shootErrs.shootDate).toBeDefined()
    expect(shootErrs.location).toBeDefined()
    expect(shootErrs.generalCallTime).toBeDefined()

    const sceneErrs = validateSceneInput({
      sceneNumber: '',
      description: 'Valid desc',
      shootingTime: '08:00',
    })
    expect(hasValidationErrors(sceneErrs)).toBe(true)

    const castErrs = validateCastInput({
      actorName: 'Claire Sato',
      characterName: '',
      callTime: '07:00',
    })
    expect(castErrs.characterName).toBeDefined()
  })

  it('allows incomplete text fields in draft mode while enforcing strictness in shared mode', () => {
    const draftPayload = {
      version: 1,
      shootDetails: {
        productionName: '',
        shootDate: '2026-12-12',
        location: '',
        generalCallTime: '07:00',
        productionNotes: '',
      },
      scenes: [],
      cast: [],
    }

    expect(validateCallSheetData(draftPayload, 'draft').ok).toBe(true)
    expect(validateCallSheetData(draftPayload, 'shared').ok).toBe(false)
  })

  it('sanitizes control characters, rejects duplicate IDs, and prevents prototype pollution', () => {
    const maliciousJson = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"v":1,"shootDetails":{"productionName":"Night\\u0000 Shoot","shootDate":"2026-12-12","location":"Stage 1\\u0007","generalCallTime":"07:00","productionNotes":"Line 1\\nLine 2\\u0000"},"scenes":[{"id":"dup","sceneNumber":"1","description":"A","shootingTime":"08:00"},{"id":"dup","sceneNumber":"2","description":"B","shootingTime":"09:00"}],"cast":[]}',
    )

    const dupResult = validateCallSheetData(maliciousJson, 'shared')
    expect(dupResult.ok).toBe(false)

    maliciousJson.scenes[1].id = 'unique_2'
    const okResult = validateCallSheetData(maliciousJson, 'shared')
    expect(okResult.ok).toBe(true)
    if (okResult.ok) {
      expect(okResult.data.shootDetails.productionName).toBe('Night Shoot')
      expect(okResult.data.shootDetails.location).toBe('Stage 1')
      expect(okResult.data.shootDetails.productionNotes).toBe('Line 1\nLine 2')
      expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    }
  })

  it('rejects oversized scene or cast arrays cleanly', () => {
    const tooManyScenes = Array.from({ length: 201 }, (_, idx) => ({
      id: `s_${idx}`,
      sceneNumber: String(idx + 1),
      description: 'Test scene',
      shootingTime: '08:00',
    }))
    const res = validateCallSheetData(
      {
        version: 1,
        shootDetails: {
          productionName: 'Feature',
          shootDate: '2026-12-12',
          location: 'Stage',
          generalCallTime: '07:00',
          productionNotes: '',
        },
        scenes: tooManyScenes,
        cast: [],
      },
      'shared',
    )
    expect(res.ok).toBe(false)
  })
})
