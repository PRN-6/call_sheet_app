import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CALLSHEET_STORAGE_KEY,
  loadDraft,
  saveDraft,
} from '@/lib/storage'
import { createBlankCallSheet } from '@/lib/sampleData'

describe('localStorage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('initializes with starter sample when storage is empty', () => {
    const loaded = loadDraft()
    expect(loaded.storageAvailable).toBe(true)
    expect(loaded.status).toBe('initialized')
    expect(loaded.callSheet.shootDetails.productionName.length).toBeGreaterThan(0)
  })

  it('saves and restores a draft cleanly across reloads', () => {
    const draft = createBlankCallSheet()
    draft.shootDetails.productionName = 'Harbor Dawn'
    draft.shootDetails.location = 'Stage 4'
    draft.scenes.push({
      id: 'scn_1',
      sceneNumber: '3B',
      description: 'INT. BOATHOUSE - DAWN',
      shootingTime: '06:45',
    })

    const saved = saveDraft(draft)
    expect(saved.ok).toBe(true)

    const reloaded = loadDraft()
    expect(reloaded.status).toBe('loaded')
    expect(reloaded.callSheet.shootDetails.productionName).toBe('Harbor Dawn')
    expect(reloaded.callSheet.scenes).toHaveLength(1)
    expect(reloaded.callSheet.scenes[0].sceneNumber).toBe('3B')
  })

  it('recovers gracefully from corrupt JSON in localStorage', () => {
    window.localStorage.setItem(CALLSHEET_STORAGE_KEY, '{corrupt json...')

    const reloaded = loadDraft()
    expect(reloaded.status).toBe('corrupt_reset')
    expect(reloaded.callSheet.version).toBe(1)
  })

  it('does not crash when localStorage throws security errors', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })

    const loaded = loadDraft()
    expect(loaded.storageAvailable).toBe(false)
    expect(loaded.callSheet.version).toBe(1)

    const saved = saveDraft(loaded.callSheet)
    expect(saved.ok).toBe(false)
    expect(saved.storageAvailable).toBe(false)
  })
})
