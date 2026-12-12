import { describe, expect, it } from 'vitest'
import {
  compareSceneNumbers,
  parseTimeToMinutes,
  sortCastMembers,
  sortScenes,
} from '@/lib/sorting'
import type { CastMember, Scene } from '@/types/callsheet'

describe('sorting utilities', () => {
  it('parses 24-hour times to minutes and puts invalid times last', () => {
    expect(parseTimeToMinutes('00:00')).toBe(0)
    expect(parseTimeToMinutes('06:30')).toBe(390)
    expect(parseTimeToMinutes('23:59')).toBe(1439)
    expect(parseTimeToMinutes('invalid')).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('compares film scene numbers naturally', () => {
    const numbers = ['10', '2', '12B', '12', '12A', '1']
    const sorted = [...numbers].sort(compareSceneNumbers)
    expect(sorted).toEqual(['1', '2', '10', '12', '12A', '12B'])
  })

  it('sorts scenes chronologically and uses scene number as tie-breaker', () => {
    const input: Scene[] = [
      { id: 's1', sceneNumber: '12', description: 'Afternoon', shootingTime: '14:00' },
      { id: 's2', sceneNumber: '10', description: 'Morning B', shootingTime: '08:00' },
      { id: 's3', sceneNumber: '2', description: 'Morning A', shootingTime: '08:00' },
      { id: 's4', sceneNumber: '1', description: 'Dawn', shootingTime: '06:30' },
    ]

    const sorted = sortScenes(input)
    expect(sorted.map((s) => s.id)).toEqual(['s4', 's3', 's2', 's1'])
    // Original array remains untouched
    expect(input.map((s) => s.id)).toEqual(['s1', 's2', 's3', 's4'])
  })

  it('sorts cast members by individual call time, then actor name', () => {
    const input: CastMember[] = [
      { id: 'c1', actorName: 'Zoe Lin', characterName: 'Elena', callTime: '07:00' },
      { id: 'c2', actorName: 'Amy Adams', characterName: 'Nora', callTime: '07:00' },
      { id: 'c3', actorName: 'Mark Vance', characterName: 'Sam', callTime: '06:15' },
    ]

    const sorted = sortCastMembers(input)
    expect(sorted.map((c) => c.id)).toEqual(['c3', 'c2', 'c1'])
  })
})
