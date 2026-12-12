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
    typeof sceneNumber !== 'string' ||
    typeof description !== 'string' ||
    typeof shootingTime !== 'string'
  ) {
    return { ok: false, error: `Scene entry #${index + 1} is missing required fields.` }
  }

  if (strictRequiredFields) {
    const fieldErrors = validateSceneInput({
      sceneNumber,
      description,
      shootingTime,
    })
    if (hasValidationErrors(fieldErrors)) {
      return {
        ok: false,
        error: `Scene "${sceneNumber || `#${index + 1}`}" contains invalid data.`,
      }
    }
  } else if (!isValidTime24(shootingTime)) {
    return { ok: false, error: `Scene entry #${index + 1} has an invalid time.` }
  }

  return {
    ok: true,
    scene: {
      id: id.trim(),
      sceneNumber: sceneNumber.trim(),
      description: description.trim(),
      shootingTime: shootingTime.trim(),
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
    typeof actorName !== 'string' ||
    typeof characterName !== 'string' ||
    typeof callTime !== 'string'
  ) {
    return { ok: false, error: `Cast entry #${index + 1} is missing required fields.` }
  }

  if (strictRequiredFields) {
    const fieldErrors = validateCastInput({
      actorName,
      characterName,
      callTime,
    })
    if (hasValidationErrors(fieldErrors)) {
      return {
        ok: false,
        error: `Cast member "${actorName || `#${index + 1}`}" contains invalid data.`,
      }
    }
  } else if (!isValidTime24(callTime)) {
    return { ok: false, error: `Cast entry #${index + 1} has an invalid call time.` }
  }

  return {
    ok: true,
    member: {
      id: id.trim(),
      actorName: actorName.trim(),
      characterName: characterName.trim(),
      callTime: callTime.trim(),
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

  const normalizedDetails: ShootDetails = {
    productionName: mode === 'shared' ? productionName.trim() : productionName,
    shootDate: shootDate.trim(),
    location: mode === 'shared' ? location.trim() : location,
    generalCallTime: generalCallTime.trim(),
    productionNotes: typeof productionNotes === 'string' ? productionNotes : '',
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
    if (!isValidISODate(normalizedDetails.shootDate) || !isValidTime24(normalizedDetails.generalCallTime)) {
      return { ok: false, error: 'Saved shoot date or call time is invalid.' }
    }
  }

  if (!Array.isArray(raw.scenes) || !Array.isArray(raw.cast)) {
    return { ok: false, error: 'Scene schedule or cast list is invalid.' }
  }

  if (raw.scenes.length > 200 || raw.cast.length > 200) {
    return { ok: false, error: 'Call sheet exceeds supported item limits.' }
  }

  const scenes: Scene[] = []
  for (let i = 0; i < raw.scenes.length; i += 1) {
    const parsed = validateSceneRecord(raw.scenes[i], i, mode === 'shared')
    if (!parsed.ok) return parsed
    scenes.push(parsed.scene)
  }

  const cast: CastMember[] = []
  for (let i = 0; i < raw.cast.length; i += 1) {
    const parsed = validateCastRecord(raw.cast[i], i, mode === 'shared')
    if (!parsed.ok) return parsed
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
