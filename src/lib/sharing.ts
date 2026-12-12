import type { CallSheet } from '@/types/callsheet'
import { sortCastMembers, sortScenes } from '@/lib/sorting'
import {
  CALLSHEET_SCHEMA_VERSION,
  validateCallSheetData,
} from '@/lib/validation'

export const SHARE_HASH_KEY = 's'
const MAX_SHARE_TOKEN_LENGTH = 48_000

interface ShareEnvelope {
  v: number
  shootDetails: CallSheet['shootDetails']
  scenes: CallSheet['scenes']
  cast: CallSheet['cast']
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(token: string): Uint8Array {
  if (!/^[A-Za-z0-9\-_]+$/.test(token)) {
    throw new Error('Invalid characters in share token.')
  }
  const base64 = token.replace(/-/g, '+').replace(/_/g, '/')
  const padding = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4))
  const binary = atob(base64 + padding)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

/** Encodes a call sheet into a URL-safe UTF-8 base64url payload string. */
export function encodeCallSheetToHash(callSheet: CallSheet): string {
  const envelope: ShareEnvelope = {
    v: CALLSHEET_SCHEMA_VERSION,
    shootDetails: {
      productionName: callSheet.shootDetails.productionName.trim(),
      shootDate: callSheet.shootDetails.shootDate.trim(),
      location: callSheet.shootDetails.location.trim(),
      generalCallTime: callSheet.shootDetails.generalCallTime.trim(),
      productionNotes: callSheet.shootDetails.productionNotes,
    },
    scenes: sortScenes(callSheet.scenes),
    cast: sortCastMembers(callSheet.cast),
  }

  const json = JSON.stringify(envelope)
  const bytes = new TextEncoder().encode(json)
  return bytesToBase64Url(bytes)
}

/** Builds a full shareable URL pointing to the read-only hash view. */
export function buildShareUrl(callSheet: CallSheet, origin?: string): string {
  const resolvedOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '')
  const token = encodeCallSheetToHash(callSheet)
  return `${resolvedOrigin}/#${SHARE_HASH_KEY}=${token}`
}

/**
 * Checks whether a URL hash represents a shared call sheet link.
 * Returns the raw token (possibly empty if truncated) or null if no share param is present.
 */
export function extractShareTokenFromHash(hash: string): string | null {
  if (!hash) return null
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash
  if (!cleanHash) return null

  // Support "#s=<token>" and "#/s=<token>"
  const normalized = cleanHash.startsWith('/') ? cleanHash.slice(1) : cleanHash
  const prefix = `${SHARE_HASH_KEY}=`
  if (!normalized.startsWith(prefix)) {
    return null
  }

  return normalized.slice(prefix.length)
}

export type DecodeShareResult =
  | { ok: true; data: CallSheet }
  | { ok: false; error: string }

/** Decodes and strictly validates a shared call sheet from a URL hash string. */
export function decodeCallSheetFromHash(hash: string): DecodeShareResult {
  const token = extractShareTokenFromHash(hash)
  if (token === null || token.trim() === '') {
    return {
      ok: false,
      error:
        'This share link is incomplete or missing call sheet data. Ask the sender for a complete link.',
    }
  }

  if (token.length > MAX_SHARE_TOKEN_LENGTH) {
    return {
      ok: false,
      error: 'This share link exceeds the supported size limit.',
    }
  }

  let parsed: unknown
  try {
    const bytes = base64UrlToBytes(token.trim())
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    parsed = JSON.parse(json)
  } catch {
    return {
      ok: false,
      error:
        'This share link could not be decoded. Verify that the full URL was copied without truncation.',
    }
  }

  const validated = validateCallSheetData(parsed, 'shared')
  if (!validated.ok) {
    return {
      ok: false,
      error: validated.error,
    }
  }

  return { ok: true, data: validated.data }
}
