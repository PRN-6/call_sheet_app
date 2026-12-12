import type { CallSheet } from '@/types/callsheet'
import { createSampleCallSheet } from '@/lib/sampleData'
import { validateCallSheetData } from '@/lib/validation'

export const CALLSHEET_STORAGE_KEY = 'callsheet.draft.v1'

export type LoadDraftStatus = 'loaded' | 'initialized' | 'corrupt_reset'

export interface LoadDraftResult {
  callSheet: CallSheet
  status: LoadDraftStatus
  storageAvailable: boolean
}

export interface SaveDraftResult {
  ok: boolean
  storageAvailable: boolean
  error?: string
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null
    }
    const probeKey = '__callsheet_storage_probe__'
    window.localStorage.setItem(probeKey, '1')
    window.localStorage.removeItem(probeKey)
    return window.localStorage
  } catch {
    return null
  }
}

export function isStorageAvailable(): boolean {
  return getSafeStorage() !== null
}

export function saveDraft(callSheet: CallSheet): SaveDraftResult {
  const storage = getSafeStorage()
  if (!storage) {
    return {
      ok: false,
      storageAvailable: false,
      error: 'Browser local storage is unavailable.',
    }
  }

  try {
    storage.setItem(CALLSHEET_STORAGE_KEY, JSON.stringify(callSheet))
    return { ok: true, storageAvailable: true }
  } catch (err) {
    return {
      ok: false,
      storageAvailable: true,
      error:
        err instanceof Error
          ? err.message
          : 'Unable to save draft to local storage.',
    }
  }
}

export function loadDraft(): LoadDraftResult {
  const storage = getSafeStorage()
  if (!storage) {
    return {
      callSheet: createSampleCallSheet(),
      status: 'initialized',
      storageAvailable: false,
    }
  }

  let rawValue: string | null = null
  try {
    rawValue = storage.getItem(CALLSHEET_STORAGE_KEY)
  } catch {
    return {
      callSheet: createSampleCallSheet(),
      status: 'initialized',
      storageAvailable: false,
    }
  }

  if (rawValue === null) {
    const starter = createSampleCallSheet()
    saveDraft(starter)
    return {
      callSheet: starter,
      status: 'initialized',
      storageAvailable: true,
    }
  }

  try {
    const parsed: unknown = JSON.parse(rawValue)
    const validated = validateCallSheetData(parsed, 'draft')
    if (validated.ok) {
      return {
        callSheet: validated.data,
        status: 'loaded',
        storageAvailable: true,
      }
    }
  } catch {
    // Fall through to safe reset when JSON is malformed
  }

  const fallback = createSampleCallSheet()
  saveDraft(fallback)
  return {
    callSheet: fallback,
    status: 'corrupt_reset',
    storageAvailable: true,
  }
}

export function clearStoredDraft(): void {
  const storage = getSafeStorage()
  if (!storage) return
  try {
    storage.removeItem(CALLSHEET_STORAGE_KEY)
  } catch {
    // Ignore storage removal errors gracefully
  }
}
