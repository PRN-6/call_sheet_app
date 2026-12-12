import type {
  CallSheet,
  CastMember,
  Scene,
  ShootDetails,
} from '@/types/callsheet'
import { sortCastMembers, sortScenes } from '@/lib/sorting'

export const CALLSHEET_SCHEMA_VERSION = 1

export type ShootDetailsErrors = Partial<Record<keyof ShootDetails, string>>
export type SceneFormErrors = Partial<
  Record<'sceneNumber' | 'description' | 'shootingTime', string>
>
export type CastFormErrors = Partial<
  Record<'actorName' | 'characterName' | 'callTime', string>
>

/** Strips ASCII control characters from single-line strings (preserving normal whitespace). */
function sanitizeSingleLine(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001F\u007F]/g, '')
}

/** Strips dangerous control characters from multi-line notes while keeping newlines and tabs. */
function sanitizeMultiLine(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
}

export function isValidTime24(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim())
}

export function isValidISODate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

export function validateShootDetails(details: ShootDetails): ShootDetailsErrors {
  const errors: ShootDetailsErrors = {}

  if (!details.productionName.trim()) {
    errors.productionName = 'Production name is required.'
  } else if (details.productionName.trim().length > 120) {
    errors.productionName = 'Keep production name under 120 characters.'
  }

  if (!isValidISODate(details.shootDate)) {
    errors.shootDate = 'Enter a valid shoot date.'
  }

  if (!details.location.trim()) {
    errors.location = 'Shooting location is required.'
  } else if (details.location.trim().length > 200) {
    errors.location = 'Keep location under 200 characters.'
  }

  if (!isValidTime24(details.generalCallTime)) {
    errors.generalCallTime = 'Enter a valid general crew call time.'
  }

  if (details.productionNotes.length > 2000) {
    errors.productionNotes = 'Keep production notes under 2,000 characters.'
  }

  return errors
}

export function validateSceneInput(
  input: Omit<Scene, 'id'>,
): SceneFormErrors {
  const errors: SceneFormErrors = {}

  if (!input.sceneNumber.trim()) {
    errors.sceneNumber = 'Scene number is required.'
  } else if (input.sceneNumber.trim().length > 20) {
    errors.sceneNumber = 'Keep scene number under 20 characters.'
  }

  if (!input.description.trim()) {
    errors.description = 'Scene description is required.'
  } else if (input.description.trim().length > 240) {
    errors.description = 'Keep description under 240 characters.'
  }

  if (!isValidTime24(input.shootingTime)) {
    errors.shootingTime = 'Enter a valid shooting time.'
  }

  return errors
}

export function validateCastInput(
  input: Omit<CastMember, 'id'>,
): CastFormErrors {
  const errors: CastFormErrors = {}

  if (!input.actorName.trim()) {
    errors.actorName = 'Actor name is required.'
  } else if (input.actorName.trim().length > 100) {
    errors.actorName = 'Keep actor name under 100 characters.'
  }

  if (!input.characterName.trim()) {
    errors.characterName = 'Character name is required.'
  } else if (input.characterName.trim().length > 100) {
    errors.characterName = 'Keep character name under 100 characters.'
  }

  if (!isValidTime24(input.callTime)) {
    errors.callTime = 'Enter a valid individual call time.'
  }

  return errors
}

export function hasValidationErrors(
  errors: Record<string, string | undefined>,
): boolean {
  return Object.values(errors).some(Boolean)
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validateSceneRecord(
  item: unknown,
  index: number,
  strictRequiredFields: boolean,
): { ok: true; scene: Scene } | { ok: false; error: string } {
  if (!isPlainObject(item)) {
    return { ok: false, error: `Scene entry #${index + 1} has an invalid format.` }
  }

  const { id, sceneNumber, description, shootingTime } = item
  if (
    typeof id !== 'string' ||
    !id.trim() ||
    id.trim().length > 64 ||
    typeof sceneNumber !== 'string' ||
    typeof description !== 'string' ||
    typeof shootingTime !== 'string'
  ) {
    return { ok: false, error: `Scene entry #${index + 1} is missing required fields.` }
  }

  const cleanNumber = sanitizeSingleLine(sceneNumber).trim()
  const cleanDescription = sanitizeSingleLine(description).trim()
  const cleanTime = shootingTime.trim()

  if (strictRequiredFields) {
    const fieldErrors = validateSceneInput({
      sceneNumber: cleanNumber,
      description: cleanDescription,
      shootingTime: cleanTime,
    })
    if (hasValidationErrors(fieldErrors)) {
      return {
        ok: false,
        error: `Scene "${cleanNumber || `#${index + 1}`}" contains invalid data.`,
      }
    }
  } else {
    if (
      !isValidTime24(cleanTime) ||
      cleanNumber.length > 20 ||
      cleanDescription.length > 240
    ) {
      return { ok: false, error: `Scene entry #${index + 1} contains invalid data.` }
    }
  }

  return {
    ok: true,
    scene: {
      id: sanitizeSingleLine(id).trim(),
      sceneNumber: cleanNumber,
      description: cleanDescription,
      shootingTime: cleanTime,
    },
  }
}

function validateCastRecord(
  item: unknown,
  index: number,
  strictRequiredFields: boolean,
): { ok: true; member: CastMember } | { ok: false; error: string } {
  if (!isPlainObject(item)) {
    return { ok: false, error: `Cast entry #${index + 1} has an invalid format.` }
  }

  const { id, actorName, characterName, callTime } = item
  if (
    typeof id !== 'string' ||
    !id.trim() ||
    id.trim().length > 64 ||
    typeof actorName !== 'string' ||
    typeof characterName !== 'string' ||
    typeof callTime !== 'string'
  ) {
    return { ok: false, error: `Cast entry #${index + 1} is missing required fields.` }
  }

  const cleanActor = sanitizeSingleLine(actorName).trim()
  const cleanCharacter = sanitizeSingleLine(characterName).trim()
  const cleanTime = callTime.trim()

  if (strictRequiredFields) {
    const fieldErrors = validateCastInput({
      actorName: cleanActor,
      characterName: cleanCharacter,
      callTime: cleanTime,
    })
    if (hasValidationErrors(fieldErrors)) {
      return {
        ok: false,
        error: `Cast member "${cleanActor || `#${index + 1}`}" contains invalid data.`,
      }
    }
  } else {
    if (
      !isValidTime24(cleanTime) ||
      cleanActor.length > 100 ||
      cleanCharacter.length > 100
    ) {
      return { ok: false, error: `Cast entry #${index + 1} contains invalid data.` }
    }
  }

  return {
    ok: true,
    member: {
      id: sanitizeSingleLine(id).trim(),
      actorName: cleanActor,
      characterName: cleanCharacter,
      callTime: cleanTime,
    },
  }
}

/**
 * Validates and normalizes an unknown CallSheet structure.
 * `mode: 'shared'` enforces complete production header info for read-only shared links;
 * `mode: 'draft'` permits in-progress blank text fields when restoring a local browser draft.
 */
export function validateCallSheetData(
  raw: unknown,
  mode: 'shared' | 'draft',
): { ok: true; data: CallSheet } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Call sheet payload is malformed.' }
  }

  const rawVersion = raw.version ?? raw.v
  if (rawVersion !== CALLSHEET_SCHEMA_VERSION) {
    return { ok: false, error: 'Unsupported or missing call sheet version.' }
  }

  if (!isPlainObject(raw.shootDetails)) {
    return { ok: false, error: 'Shoot details are missing or invalid.' }
  }

  const {
    productionName,
    shootDate,
    location,
    generalCallTime,
    productionNotes,
  } = raw.shootDetails

  if (
    typeof productionName !== 'string' ||
    typeof shootDate !== 'string' ||
    typeof location !== 'string' ||
    typeof generalCallTime !== 'string' ||
    (productionNotes !== undefined && typeof productionNotes !== 'string')
  ) {
    return { ok: false, error: 'Shoot details contain invalid field types.' }
  }

  const cleanProductionName = sanitizeSingleLine(productionName)
  const cleanLocation = sanitizeSingleLine(location)
  const cleanNotes =
    typeof productionNotes === 'string' ? sanitizeMultiLine(productionNotes) : ''

  const normalizedDetails: ShootDetails = {
    productionName: mode === 'shared' ? cleanProductionName.trim() : cleanProductionName,
    shootDate: shootDate.trim(),
    location: mode === 'shared' ? cleanLocation.trim() : cleanLocation,
    generalCallTime: generalCallTime.trim(),
    productionNotes: cleanNotes,
  }

  if (mode === 'shared') {
    const headerErrors = validateShootDetails(normalizedDetails)
    if (hasValidationErrors(headerErrors)) {
      const firstError = Object.values(headerErrors).find(Boolean)
      return {
        ok: false,
        error: firstError ?? 'Shared call sheet is missing required shoot details.',
      }
    }
  } else {
    if (
      !isValidISODate(normalizedDetails.shootDate) ||
      !isValidTime24(normalizedDetails.generalCallTime) ||
      normalizedDetails.productionName.length > 120 ||
      normalizedDetails.location.length > 200 ||
      normalizedDetails.productionNotes.length > 2000
    ) {
      return { ok: false, error: 'Saved shoot details contain invalid values.' }
    }
  }

  if (!Array.isArray(raw.scenes) || !Array.isArray(raw.cast)) {
    return { ok: false, error: 'Scene schedule or cast list is invalid.' }
  }

  if (raw.scenes.length > 200 || raw.cast.length > 200) {
    return { ok: false, error: 'Call sheet exceeds supported item limits.' }
  }

  const scenes: Scene[] = []
  const seenSceneIds = new Set<string>()
  for (let i = 0; i < raw.scenes.length; i += 1) {
    const parsed = validateSceneRecord(raw.scenes[i], i, mode === 'shared')
    if (!parsed.ok) return parsed
    if (seenSceneIds.has(parsed.scene.id)) {
      return { ok: false, error: 'Duplicate scene identifier found in schedule.' }
    }
    seenSceneIds.add(parsed.scene.id)
    scenes.push(parsed.scene)
  }

  const cast: CastMember[] = []
  const seenCastIds = new Set<string>()
  for (let i = 0; i < raw.cast.length; i += 1) {
    const parsed = validateCastRecord(raw.cast[i], i, mode === 'shared')
    if (!parsed.ok) return parsed
    if (seenCastIds.has(parsed.member.id)) {
      return { ok: false, error: 'Duplicate cast identifier found in cast list.' }
    }
    seenCastIds.add(parsed.member.id)
    cast.push(parsed.member)
  }

  const updatedAt =
    typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
      ? raw.updatedAt
      : new Date().toISOString()

  return {
    ok: true,
    data: {
      version: CALLSHEET_SCHEMA_VERSION,
      shootDetails: normalizedDetails,
      scenes: sortScenes(scenes),
      cast: sortCastMembers(cast),
      updatedAt,
    },
  }
}
