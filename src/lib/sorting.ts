import type { CastMember, Scene } from '@/types/callsheet'

/** Parses "HH:mm" to integer minutes since midnight, placing invalid times last. */
export function parseTimeToMinutes(time24: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time24.trim())
  if (!match) return Number.MAX_SAFE_INTEGER
  return Number(match[1]) * 60 + Number(match[2])
}

/** Natural comparison for film scene numbers (e.g. "2" < "10", "12" < "12A" < "12B"). */
export function compareSceneNumbers(a: string, b: string): number {
  const cleanA = a.trim()
  const cleanB = b.trim()

  const partsA = /^(\d+)(.*)$/.exec(cleanA)
  const partsB = /^(\d+)(.*)$/.exec(cleanB)

  if (partsA && partsB) {
    const numDiff = Number(partsA[1]) - Number(partsB[1])
    if (numDiff !== 0) return numDiff

    const suffixA = partsA[2].trim().toUpperCase()
    const suffixB = partsB[2].trim().toUpperCase()
    if (suffixA !== suffixB) {
      return suffixA.localeCompare(suffixB, undefined, { numeric: true })
    }
  }

  return cleanA.localeCompare(cleanB, undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

/** Returns scenes sorted chronologically by shootingTime, then naturally by sceneNumber. */
export function sortScenes(scenes: readonly Scene[]): Scene[] {
  return [...scenes].sort((a, b) => {
    const timeDiff =
      parseTimeToMinutes(a.shootingTime) - parseTimeToMinutes(b.shootingTime)
    if (timeDiff !== 0) return timeDiff

    const sceneDiff = compareSceneNumbers(a.sceneNumber, b.sceneNumber)
    if (sceneDiff !== 0) return sceneDiff

    return a.id.localeCompare(b.id)
  })
}

/** Returns cast members sorted by individual callTime, then alphabetically by actorName. */
export function sortCastMembers(cast: readonly CastMember[]): CastMember[] {
  return [...cast].sort((a, b) => {
    const timeDiff =
      parseTimeToMinutes(a.callTime) - parseTimeToMinutes(b.callTime)
    if (timeDiff !== 0) return timeDiff

    const actorDiff = a.actorName.localeCompare(b.actorName, undefined, {
      sensitivity: 'base',
    })
    if (actorDiff !== 0) return actorDiff

    const charDiff = a.characterName.localeCompare(b.characterName, undefined, {
      sensitivity: 'base',
    })
    if (charDiff !== 0) return charDiff

    return a.id.localeCompare(b.id)
  })
}
