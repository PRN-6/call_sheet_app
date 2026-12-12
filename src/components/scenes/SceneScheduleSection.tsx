import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { Scene } from '@/types/callsheet'
import { formatTimeDisplay } from '@/lib/formatting'
import { parseTimeToMinutes } from '@/lib/sorting'
import { Button } from '@/components/ui/button'
import { SceneFormDialog } from '@/components/scenes/SceneFormDialog'

interface SceneScheduleSectionProps {
  scenes: Scene[]
  generalCallTime: string
  onAddScene: (values: Omit<Scene, 'id'>) => void
  onUpdateScene: (id: string, values: Omit<Scene, 'id'>) => void
  onDeleteScene: (scene: Scene) => void
}

function suggestNextSceneTime(scenes: Scene[], generalCallTime: string): string {
  if (scenes.length === 0) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(generalCallTime)
      ? generalCallTime
      : '08:00'
  }
  const latest = scenes[scenes.length - 1]
  const minutes = parseTimeToMinutes(latest.shootingTime)
  if (!Number.isFinite(minutes) || minutes > 23 * 60) {
    return '09:00'
  }
  const nextMinutes = Math.min(minutes + 60, 23 * 60 + 59)
  const h = String(Math.floor(nextMinutes / 60)).padStart(2, '0')
  const m = String(nextMinutes % 60).padStart(2, '0')
  return `${h}:${m}`
}

export function SceneScheduleSection({
  scenes,
  generalCallTime,
  onAddScene,
  onUpdateScene,
  onDeleteScene,
}: SceneScheduleSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingScene, setEditingScene] = useState<Scene | null>(null)

  const defaultTime = useMemo(
    () => suggestNextSceneTime(scenes, generalCallTime),
    [scenes, generalCallTime],
  )

  const openCreateDialog = () => {
    setEditingScene(null)
    setDialogOpen(true)
  }

  const openEditDialog = (scene: Scene) => {
    setEditingScene(scene)
    setDialogOpen(true)
  }

  const handleFormSubmit = (values: Omit<Scene, 'id'>) => {
    if (editingScene) {
      onUpdateScene(editingScene.id, values)
    } else {
      onAddScene(values)
    }
  }

  return (
    <section
      aria-labelledby="scene-schedule-heading"
      className="space-y-3 border-t border-[#E6E5DF] pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="tabular-nums text-[11px] font-semibold tracking-[0.08em] text-[#B77A42]">
            02
          </span>
          <h2
            id="scene-schedule-heading"
            className="text-[14px] font-semibold tracking-[-0.01em] text-[#20211F]"
          >
            Scene Schedule
          </h2>
          <span className="tabular-nums text-[12px] text-[#777873]">
            {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}
          </span>
          <span className="hidden text-[12px] text-[#777873] sm:inline">
            · Chronological order
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openCreateDialog}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Scene</span>
        </Button>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-[#DCDAD2] bg-[#FFFFFF]">
        {scenes.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-[13.5px] font-medium text-[#20211F]">
              No scenes scheduled yet
            </p>
            <p className="mt-1 text-[12.5px] text-[#777873]">
              Add each scene with its shooting time to build the daily schedule.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={openCreateDialog}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add First Scene</span>
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6E5DF] bg-[#FAF9F6] text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#777873]">
                    <th scope="col" className="w-[88px] px-3.5 py-2">
                      Scene
                    </th>
                    <th scope="col" className="px-3.5 py-2">
                      Description
                    </th>
                    <th scope="col" className="w-[110px] px-3.5 py-2">
                      Time
                    </th>
                    <th scope="col" className="w-[84px] px-3.5 py-2 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E5DF] text-[13.5px]">
                  {scenes.map((scene) => (
                    <tr
                      key={scene.id}
                      className="transition-colors duration-100 hover:bg-[#FAF9F6]"
                    >
                      <td className="px-3.5 py-2.5 align-top font-semibold tabular-nums text-[#20211F]">
                        {scene.sceneNumber}
                      </td>
                      <td className="px-3.5 py-2.5 align-top leading-snug break-words text-[#20211F]">
                        {scene.description}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 align-top font-medium tabular-nums text-[#20211F]">
                        {formatTimeDisplay(scene.shootingTime)}
                      </td>
                      <td className="px-3.5 py-1.5 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEditDialog(scene)}
                            aria-label={`Edit scene ${scene.sceneNumber}`}
                            title="Edit scene"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="destructive-ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => onDeleteScene(scene)}
                            aria-label={`Delete scene ${scene.sceneNumber}`}
                            title="Delete scene"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Hairline Ledger Rows */}
            <div className="divide-y divide-[#E6E5DF] sm:hidden">
              {scenes.map((scene) => (
                <div key={scene.id} className="px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[12px] font-semibold uppercase tracking-[0.06em] tabular-nums text-[#20211F]">
                        Sc. {scene.sceneNumber}
                      </span>
                      <span className="text-[#E6E5DF]" aria-hidden="true">
                        /
                      </span>
                      <span className="text-[13px] font-medium tabular-nums text-[#B77A42]">
                        {formatTimeDisplay(scene.shootingTime)}
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEditDialog(scene)}
                        aria-label={`Edit scene ${scene.sceneNumber}`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="destructive-ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onDeleteScene(scene)}
                        aria-label={`Delete scene ${scene.sceneNumber}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 text-[13.5px] leading-snug break-words text-[#20211F]">
                    {scene.description}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <SceneFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialScene={editingScene}
        defaultShootingTime={defaultTime}
        onSubmit={handleFormSubmit}
      />
    </section>
  )
}
