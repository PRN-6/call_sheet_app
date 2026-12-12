import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  RotateCcw,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { CastMember, CallSheet, Scene, ShootDetails } from '@/types/callsheet'
import type { DraftSaveState } from '@/hooks/useCallSheetDraft'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { CastSection } from '@/components/cast/CastSection'
import { ShootDetailsForm } from '@/components/forms/ShootDetailsForm'
import { SceneScheduleSection } from '@/components/scenes/SceneScheduleSection'

type UndoItem =
  | { kind: 'scene'; item: Scene; label: string }
  | { kind: 'cast'; item: CastMember; label: string }

interface EditorPageProps {
  callSheet: CallSheet
  saveState: DraftSaveState
  saveError: string | null
  corruptRecovered: boolean
  onDismissCorruptNotice: () => void
  onUpdateShootDetails: (patch: Partial<ShootDetails>) => void
  onAddScene: (values: Omit<Scene, 'id'>) => void
  onUpdateScene: (id: string, values: Omit<Scene, 'id'>) => void
  onDeleteScene: (id: string) => Scene | null
  onRestoreScene: (scene: Scene) => void
  onAddCastMember: (values: Omit<CastMember, 'id'>) => void
  onUpdateCastMember: (id: string, values: Omit<CastMember, 'id'>) => void
  onDeleteCastMember: (id: string) => CastMember | null
  onRestoreCastMember: (member: CastMember) => void
  onResetToBlank: () => void
  onLoadSample: () => void
  onPreview: () => void
  forceShowErrors: boolean
}

export function EditorPage({
  callSheet,
  saveState,
  saveError,
  corruptRecovered,
  onDismissCorruptNotice,
  onUpdateShootDetails,
  onAddScene,
  onUpdateScene,
  onDeleteScene,
  onRestoreScene,
  onAddCastMember,
  onUpdateCastMember,
  onDeleteCastMember,
  onRestoreCastMember,
  onResetToBlank,
  onLoadSample,
  onPreview,
  forceShowErrors,
}: EditorPageProps) {
  const [undoItem, setUndoItem] = useState<UndoItem | null>(null)
  const undoTimerRef = useRef<number | null>(null)

  const clearUndoTimer = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current)
      undoTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => clearUndoTimer()
  }, [])

  const showUndoToast = (next: UndoItem) => {
    clearUndoTimer()
    setUndoItem(next)
    undoTimerRef.current = window.setTimeout(() => {
      setUndoItem(null)
    }, 6000)
  }

  const handleDeleteScene = (scene: Scene) => {
    const removed = onDeleteScene(scene.id)
    if (removed) {
      showUndoToast({
        kind: 'scene',
        item: removed,
        label: `Removed Scene ${removed.sceneNumber}`,
      })
    }
  }

  const handleDeleteCast = (member: CastMember) => {
    const removed = onDeleteCastMember(member.id)
    if (removed) {
      showUndoToast({
        kind: 'cast',
        item: removed,
        label: `Removed ${removed.actorName}`,
      })
    }
  }

  const handleUndo = () => {
    if (!undoItem) return
    clearUndoTimer()
    if (undoItem.kind === 'scene') {
      onRestoreScene(undoItem.item)
    } else {
      onRestoreCastMember(undoItem.item)
    }
    setUndoItem(null)
  }

  const isSheetEmpty =
    !callSheet.shootDetails.productionName.trim() &&
    !callSheet.shootDetails.location.trim() &&
    !callSheet.shootDetails.productionNotes.trim() &&
    callSheet.scenes.length === 0 &&
    callSheet.cast.length === 0

  return (
    <main className="mx-auto max-w-[900px] px-4 py-6 sm:px-6 sm:py-8">
      {/* Workspace Header */}
      <div className="mb-6 flex flex-col gap-3 border-b border-[#E6E5DF] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-[#20211F]">
            Call Sheet Editor
          </h1>
          <p className="mt-1 text-[13px] text-[#777873]">
            Build your shoot schedule, assign cast call times, and generate a print-ready call sheet.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isSheetEmpty ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onLoadSample}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Sample</span>
            </Button>
          ) : null}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Start a blank call sheet?</AlertDialogTitle>
                <AlertDialogDescription>
                  This clears your current local draft—including shoot details,
                  scenes, and cast calls—so you can start fresh. This cannot be
                  undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    clearUndoTimer()
                    setUndoItem(null)
                    onResetToBlank()
                  }}
                >
                  Clear Draft
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Storage / recovery notices */}
      {corruptRecovered ? (
        <div
          role="status"
          className="mb-5 flex items-start justify-between gap-3 rounded-md border border-[#B77A42]/35 bg-[#FFFFFF] px-4 py-3 text-[13px] text-[#20211F]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B77A42]"
              aria-hidden="true"
            />
            <p>
              Previously saved browser data was invalid and could not be restored. A clean starter sheet was loaded.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={onDismissCorruptNotice}
            aria-label="Dismiss notice"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : null}

      {saveState !== 'saved' && saveError ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-[#B77A42]/35 bg-[#FFFFFF] px-4 py-3 text-[13px] text-[#20211F]"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B77A42]"
            aria-hidden="true"
          />
          <p>{saveError}</p>
        </div>
      ) : null}

      {/* Core Editor Sections */}
      <div className="space-y-8">
        <ShootDetailsForm
          details={callSheet.shootDetails}
          onChange={onUpdateShootDetails}
          forceShowErrors={forceShowErrors}
        />

        <SceneScheduleSection
          scenes={callSheet.scenes}
          generalCallTime={callSheet.shootDetails.generalCallTime}
          onAddScene={onAddScene}
          onUpdateScene={onUpdateScene}
          onDeleteScene={handleDeleteScene}
        />

        <CastSection
          cast={callSheet.cast}
          generalCallTime={callSheet.shootDetails.generalCallTime}
          onAddCastMember={onAddCastMember}
          onUpdateCastMember={onUpdateCastMember}
          onDeleteCastMember={handleDeleteCast}
        />
      </div>

      {/* Bottom Workspace Action Bar */}
      <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#E6E5DF] pt-5 sm:flex-row sm:items-center">
        <p className="tabular-nums text-[12.5px] text-[#777873]">
          {callSheet.scenes.length}{' '}
          {callSheet.scenes.length === 1 ? 'scene' : 'scenes'} ·{' '}
          {callSheet.cast.length}{' '}
          {callSheet.cast.length === 1 ? 'cast member' : 'cast members'}
        </p>

        <Button type="button" size="lg" onClick={onPreview}>
          <span>Preview Call Sheet</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {/* Undo Toast */}
      <AnimatePresence>
        {undoItem ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-md border border-[#E6E5DF] bg-[#20211F] px-3.5 py-2.5 text-[13px] text-[#FFFFFF] shadow-[0_6px_18px_rgba(32,33,31,0.16)] print:hidden"
          >
            <span>{undoItem.label}</span>
            <button
              type="button"
              onClick={handleUndo}
              className="font-semibold text-[#D7A97B] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D7A97B] cursor-pointer"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => {
                clearUndoTimer()
                setUndoItem(null)
              }}
              aria-label="Dismiss notification"
              className="rounded-sm p-0.5 text-[#FFFFFF]/70 hover:text-[#FFFFFF] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  )
}
