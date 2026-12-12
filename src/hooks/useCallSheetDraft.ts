import { useCallback, useRef, useState } from 'react'
import type {
  CallSheet,
  CastMember,
  Scene,
  ShootDetails,
} from '@/types/callsheet'
import { createId } from '@/lib/formatting'
import { createBlankCallSheet, createSampleCallSheet } from '@/lib/sampleData'
import { sortCastMembers, sortScenes } from '@/lib/sorting'
import { loadDraft, saveDraft } from '@/lib/storage'

export type DraftSaveState = 'saved' | 'unavailable' | 'error'

interface DraftHookState {
  callSheet: CallSheet
  storageAvailable: boolean
  saveState: DraftSaveState
  saveError: string | null
  corruptRecovered: boolean
}

export function useCallSheetDraft() {
  const [state, setState] = useState<DraftHookState>(() => {
    const initial = loadDraft()
    return {
      callSheet: initial.callSheet,
      storageAvailable: initial.storageAvailable,
      saveState: initial.storageAvailable ? 'saved' : 'unavailable',
      saveError: initial.storageAvailable
        ? null
        : 'Browser storage is unavailable. Edits apply to this tab only.',
      corruptRecovered: initial.status === 'corrupt_reset',
    }
  })

  // Keep a synchronous ref so updates & deletions never rely on side effects inside React state updaters.
  const callSheetRef = useRef<CallSheet>(state.callSheet)

  const commit = useCallback((updater: (prev: CallSheet) => CallSheet) => {
    const nextCallSheet: CallSheet = {
      ...updater(callSheetRef.current),
      updatedAt: new Date().toISOString(),
    }
    callSheetRef.current = nextCallSheet

    const saveResult = saveDraft(nextCallSheet)

    setState((prevState) => ({
      callSheet: nextCallSheet,
      storageAvailable: saveResult.storageAvailable,
      saveState: !saveResult.storageAvailable
        ? 'unavailable'
        : saveResult.ok
          ? 'saved'
          : 'error',
      saveError: saveResult.error ?? null,
      corruptRecovered: prevState.corruptRecovered,
    }))
  }, [])

  const updateShootDetails = useCallback(
    (patch: Partial<ShootDetails>) => {
      commit((prev) => ({
        ...prev,
        shootDetails: {
          ...prev.shootDetails,
          ...patch,
        },
      }))
    },
    [commit],
  )

  const addScene = useCallback(
    (input: Omit<Scene, 'id'>): Scene => {
      const created: Scene = {
        id: createId('scn'),
        sceneNumber: input.sceneNumber.trim(),
        description: input.description.trim(),
        shootingTime: input.shootingTime.trim(),
      }
      commit((prev) => ({
        ...prev,
        scenes: sortScenes([...prev.scenes, created]),
      }))
      return created
    },
    [commit],
  )

  const updateScene = useCallback(
    (id: string, input: Omit<Scene, 'id'>) => {
      commit((prev) => ({
        ...prev,
        scenes: sortScenes(
          prev.scenes.map((scene) =>
            scene.id === id
              ? {
                  ...scene,
                  sceneNumber: input.sceneNumber.trim(),
                  description: input.description.trim(),
                  shootingTime: input.shootingTime.trim(),
                }
              : scene,
          ),
        ),
      }))
    },
    [commit],
  )

  const deleteScene = useCallback(
    (id: string): Scene | null => {
      const removed =
        callSheetRef.current.scenes.find((scene) => scene.id === id) ?? null
      if (!removed) return null

      commit((prev) => ({
        ...prev,
        scenes: prev.scenes.filter((scene) => scene.id !== id),
      }))
      return removed
    },
    [commit],
  )

  const restoreScene = useCallback(
    (scene: Scene) => {
      commit((prev) => {
        if (prev.scenes.some((s) => s.id === scene.id)) {
          return prev
        }
        return {
          ...prev,
          scenes: sortScenes([...prev.scenes, scene]),
        }
      })
    },
    [commit],
  )

  const addCastMember = useCallback(
    (input: Omit<CastMember, 'id'>): CastMember => {
      const created: CastMember = {
        id: createId('cast'),
        actorName: input.actorName.trim(),
        characterName: input.characterName.trim(),
        callTime: input.callTime.trim(),
      }
      commit((prev) => ({
        ...prev,
        cast: sortCastMembers([...prev.cast, created]),
      }))
      return created
    },
    [commit],
  )

  const updateCastMember = useCallback(
    (id: string, input: Omit<CastMember, 'id'>) => {
      commit((prev) => ({
        ...prev,
        cast: sortCastMembers(
          prev.cast.map((member) =>
            member.id === id
              ? {
                  ...member,
                  actorName: input.actorName.trim(),
                  characterName: input.characterName.trim(),
                  callTime: input.callTime.trim(),
                }
              : member,
          ),
        ),
      }))
    },
    [commit],
  )

  const deleteCastMember = useCallback(
    (id: string): CastMember | null => {
      const removed =
        callSheetRef.current.cast.find((member) => member.id === id) ?? null
      if (!removed) return null

      commit((prev) => ({
        ...prev,
        cast: prev.cast.filter((member) => member.id !== id),
      }))
      return removed
    },
    [commit],
  )

  const restoreCastMember = useCallback(
    (member: CastMember) => {
      commit((prev) => {
        if (prev.cast.some((m) => m.id === member.id)) {
          return prev
        }
        return {
          ...prev,
          cast: sortCastMembers([...prev.cast, member]),
        }
      })
    },
    [commit],
  )

  const resetToBlank = useCallback(() => {
    commit(() => createBlankCallSheet())
  }, [commit])

  const loadSample = useCallback(() => {
    commit(() => createSampleCallSheet())
  }, [commit])

  const dismissCorruptNotice = useCallback(() => {
    setState((prev) => ({ ...prev, corruptRecovered: false }))
  }, [])

  return {
    callSheet: state.callSheet,
    storageAvailable: state.storageAvailable,
    saveState: state.saveState,
    saveError: state.saveError,
    corruptRecovered: state.corruptRecovered,
    dismissCorruptNotice,
    updateShootDetails,
    addScene,
    updateScene,
    deleteScene,
    restoreScene,
    addCastMember,
    updateCastMember,
    deleteCastMember,
    restoreCastMember,
    resetToBlank,
    loadSample,
  }
}
