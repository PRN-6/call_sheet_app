import { useEffect, useState, type FormEvent } from 'react'
import type { CastMember } from '@/types/callsheet'
import { formatTimeDisplay } from '@/lib/formatting'
import {
  hasValidationErrors,
  validateCastInput,
  type CastFormErrors,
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

interface CastFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialMember: CastMember | null
  defaultCallTime: string
  onSubmit: (values: Omit<CastMember, 'id'>) => void
}

export function CastFormDialog({
  open,
  onOpenChange,
  initialMember,
  defaultCallTime,
  onSubmit,
}: CastFormDialogProps) {
  const isEditing = initialMember !== null

  const [actorName, setActorName] = useState('')
  const [characterName, setCharacterName] = useState('')
  const [callTime, setCallTime] = useState(defaultCallTime)
  const [errors, setErrors] = useState<CastFormErrors>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!open) return
    setActorName(initialMember?.actorName ?? '')
    setCharacterName(initialMember?.characterName ?? '')
    setCallTime(initialMember?.callTime ?? defaultCallTime)
    setErrors({})
    setSubmitted(false)
  }, [open, initialMember, defaultCallTime])

  const handleFieldChange = (
    field: 'actorName' | 'characterName' | 'callTime',
    value: string,
  ) => {
    const next = {
      actorName: field === 'actorName' ? value : actorName,
      characterName: field === 'characterName' ? value : characterName,
      callTime: field === 'callTime' ? value : callTime,
    }
    if (field === 'actorName') setActorName(value)
    if (field === 'characterName') setCharacterName(value)
    if (field === 'callTime') setCallTime(value)

    if (submitted) {
      setErrors(validateCastInput(next))
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)

    const values = { actorName, characterName, callTime }
    const nextErrors = validateCastInput(values)
    setErrors(nextErrors)

    if (hasValidationErrors(nextErrors)) {
      return
    }

    onSubmit(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Cast Member' : 'Add Cast Member'}
          </DialogTitle>
          <DialogDescription>
            Cast members are ordered automatically by their individual call times.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cast-actor-input">
              Actor Name <span className="text-[#B77A42]">*</span>
            </Label>
            <Input
              id="cast-actor-input"
              value={actorName}
              onChange={(e) => handleFieldChange('actorName', e.target.value)}
              placeholder="e.g. Claire Sato"
              autoFocus
              hasError={Boolean(errors.actorName)}
              aria-describedby={
                errors.actorName ? 'cast-actor-error' : undefined
              }
            />
            {errors.actorName ? (
              <p
                id="cast-actor-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {errors.actorName}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cast-character-input">
              Character Name <span className="text-[#B77A42]">*</span>
            </Label>
            <Input
              id="cast-character-input"
              value={characterName}
              onChange={(e) =>
                handleFieldChange('characterName', e.target.value)
              }
              placeholder="e.g. Nora Halstead"
              hasError={Boolean(errors.characterName)}
              aria-describedby={
                errors.characterName ? 'cast-character-error' : undefined
              }
            />
            {errors.characterName ? (
              <p
                id="cast-character-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {errors.characterName}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="cast-time-input">
                Individual Call Time <span className="text-[#B77A42]">*</span>
              </Label>
              {callTime && !errors.callTime ? (
                <span className="tabular-nums text-[11.5px] text-[#777873]">
                  {formatTimeDisplay(callTime)}
                </span>
              ) : null}
            </div>
            <Input
              id="cast-time-input"
              type="time"
              value={callTime}
              onChange={(e) => handleFieldChange('callTime', e.target.value)}
              hasError={Boolean(errors.callTime)}
              aria-describedby={
                errors.callTime ? 'cast-time-error' : undefined
              }
            />
            {errors.callTime ? (
              <p
                id="cast-time-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {errors.callTime}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEditing ? 'Save Cast Member' : 'Add Cast Member'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
