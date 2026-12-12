import { useState, type FormEvent } from 'react'
import type { Scene } from '@/types/callsheet'
import { formatTimeDisplay } from '@/lib/formatting'
import {
  hasValidationErrors,
  validateSceneInput,
  type SceneFormErrors,
} from '@/lib/validation'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface SceneFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialScene: Scene | null
  defaultShootingTime: string
  onSubmit: (values: Omit<Scene, 'id'>) => void
}

interface SceneFormBodyProps {
  initialScene: Scene | null
  defaultShootingTime: string
  onCancel: () => void
  onSubmit: (values: Omit<Scene, 'id'>) => void
}

function SceneFormBody({
  initialScene,
  defaultShootingTime,
  onCancel,
  onSubmit,
}: SceneFormBodyProps) {
  const isEditing = initialScene !== null

  const [sceneNumber, setSceneNumber] = useState(
    initialScene?.sceneNumber ?? '',
  )
  const [shootingTime, setShootingTime] = useState(
    initialScene?.shootingTime ?? defaultShootingTime,
  )
  const [description, setDescription] = useState(
    initialScene?.description ?? '',
  )
  const [errors, setErrors] = useState<SceneFormErrors>({})
  const [submitted, setSubmitted] = useState(false)

  const handleFieldChange = (
    field: 'sceneNumber' | 'shootingTime' | 'description',
    value: string,
  ) => {
    const next = {
      sceneNumber: field === 'sceneNumber' ? value : sceneNumber,
      shootingTime: field === 'shootingTime' ? value : shootingTime,
      description: field === 'description' ? value : description,
    }
    if (field === 'sceneNumber') setSceneNumber(value)
    if (field === 'shootingTime') setShootingTime(value)
    if (field === 'description') setDescription(value)

    if (submitted) {
      setErrors(validateSceneInput(next))
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)

    const values = { sceneNumber, description, shootingTime }
    const nextErrors = validateSceneInput(values)
    setErrors(nextErrors)

    if (hasValidationErrors(nextErrors)) {
      return
    }

    onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="scene-number-input">
            Scene Number <span className="text-[#B77A42]">*</span>
          </Label>
          <Input
            id="scene-number-input"
            value={sceneNumber}
            onChange={(e) => handleFieldChange('sceneNumber', e.target.value)}
            placeholder="e.g. 12A"
            autoFocus
            hasError={Boolean(errors.sceneNumber)}
            aria-describedby={
              errors.sceneNumber ? 'scene-number-error' : undefined
            }
          />
          {errors.sceneNumber ? (
            <p
              id="scene-number-error"
              className="text-[12px] text-[#B43C2E]"
              role="alert"
            >
              {errors.sceneNumber}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="scene-time-input">
              Shooting Time <span className="text-[#B77A42]">*</span>
            </Label>
            {shootingTime && !errors.shootingTime ? (
              <span className="tabular-nums text-[11.5px] text-[#777873]">
                {formatTimeDisplay(shootingTime)}
              </span>
            ) : null}
          </div>
          <Input
            id="scene-time-input"
            type="time"
            value={shootingTime}
            onChange={(e) => handleFieldChange('shootingTime', e.target.value)}
            hasError={Boolean(errors.shootingTime)}
            aria-describedby={
              errors.shootingTime ? 'scene-time-error' : undefined
            }
          />
          {errors.shootingTime ? (
            <p
              id="scene-time-error"
              className="text-[12px] text-[#B43C2E]"
              role="alert"
            >
              {errors.shootingTime}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="scene-description-input">
          Short Description <span className="text-[#B77A42]">*</span>
        </Label>
        <Textarea
          id="scene-description-input"
          rows={3}
          value={description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }
          }}
          placeholder="e.g. INT. FERRY CABIN — DAY — Nora and Sam argue by the window"
          hasError={Boolean(errors.description)}
          aria-describedby={
            errors.description ? 'scene-description-error' : undefined
          }
        />
        {errors.description ? (
          <p
            id="scene-description-error"
            className="text-[12px] text-[#B43C2E]"
            role="alert"
          >
            {errors.description}
          </p>
        ) : null}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{isEditing ? 'Save Scene' : 'Add Scene'}</Button>
      </DialogFooter>
    </form>
  )
}

export function SceneFormDialog({
  open,
  onOpenChange,
  initialScene,
  defaultShootingTime,
  onSubmit,
}: SceneFormDialogProps) {
  const isEditing = initialScene !== null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Scene' : 'Add Scene'}</DialogTitle>
          <DialogDescription>
            Scenes are automatically ordered chronologically on the schedule.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <SceneFormBody
            key={initialScene?.id ?? 'new'}
            initialScene={initialScene}
            defaultShootingTime={defaultShootingTime}
            onCancel={() => onOpenChange(false)}
            onSubmit={(values) => {
              onSubmit(values)
              onOpenChange(false)
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
