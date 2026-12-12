import { useState } from 'react'
import type { ShootDetails } from '@/types/callsheet'
import { formatDateDisplay, formatTimeDisplay } from '@/lib/formatting'
import { validateShootDetails } from '@/lib/validation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ShootDetailsFormProps {
  details: ShootDetails
  onChange: (patch: Partial<ShootDetails>) => void
  forceShowErrors?: boolean
}

type TouchedMap = Partial<Record<keyof ShootDetails, boolean>>

export function ShootDetailsForm({
  details,
  onChange,
  forceShowErrors = false,
}: ShootDetailsFormProps) {
  const [touched, setTouched] = useState<TouchedMap>({})
  const errors = validateShootDetails(details)

  const markTouched = (field: keyof ShootDetails) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }))
  }

  const getFieldError = (field: keyof ShootDetails): string | undefined => {
    if (!forceShowErrors && !touched[field]) return undefined
    return errors[field]
  }

  const productionNameError = getFieldError('productionName')
  const shootDateError = getFieldError('shootDate')
  const locationError = getFieldError('location')
  const generalCallError = getFieldError('generalCallTime')
  const notesError = getFieldError('productionNotes')

  return (
    <section aria-labelledby="shoot-info-heading" className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2
            id="shoot-info-heading"
            className="text-[14px] font-semibold tracking-[-0.01em] text-[#20211F]"
          >
            Shoot Information
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#777873]">
            Core production header, date, call time, and location shown to cast and crew.
          </p>
        </div>
      </div>

      <div className="rounded-md border border-[#E6E5DF] bg-[#FFFFFF] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          {/* Production Name */}
          <div className="space-y-1.5 sm:col-span-7">
            <Label htmlFor="productionName">
              Production Name <span className="text-[#B77A42]">*</span>
            </Label>
            <Input
              id="productionName"
              name="productionName"
              value={details.productionName}
              onChange={(e) => onChange({ productionName: e.target.value })}
              onBlur={() => markTouched('productionName')}
              placeholder="e.g. The Last Ferry — Day 3"
              hasError={Boolean(productionNameError)}
              aria-describedby={
                productionNameError ? 'productionName-error' : undefined
              }
            />
            {productionNameError ? (
              <p
                id="productionName-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {productionNameError}
              </p>
            ) : null}
          </div>

          {/* Shoot Date */}
          <div className="space-y-1.5 sm:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="shootDate">
                Shoot Date <span className="text-[#B77A42]">*</span>
              </Label>
              {!shootDateError && details.shootDate ? (
                <span className="truncate text-[11.5px] text-[#777873]">
                  {formatDateDisplay(details.shootDate)}
                </span>
              ) : null}
            </div>
            <Input
              id="shootDate"
              name="shootDate"
              type="date"
              value={details.shootDate}
              onChange={(e) => onChange({ shootDate: e.target.value })}
              onBlur={() => markTouched('shootDate')}
              hasError={Boolean(shootDateError)}
              aria-describedby={shootDateError ? 'shootDate-error' : undefined}
            />
            {shootDateError ? (
              <p
                id="shootDate-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {shootDateError}
              </p>
            ) : null}
          </div>

          {/* Shooting Location */}
          <div className="space-y-1.5 sm:col-span-8">
            <Label htmlFor="location">
              Shooting Location <span className="text-[#B77A42]">*</span>
            </Label>
            <Input
              id="location"
              name="location"
              value={details.location}
              onChange={(e) => onChange({ location: e.target.value })}
              onBlur={() => markTouched('location')}
              placeholder="e.g. Pier 27 Ferry Terminal, 410 Embarcadero, San Francisco"
              hasError={Boolean(locationError)}
              aria-describedby={locationError ? 'location-error' : undefined}
            />
            {locationError ? (
              <p
                id="location-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {locationError}
              </p>
            ) : null}
          </div>

          {/* General Crew Call Time */}
          <div className="space-y-1.5 sm:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="generalCallTime">
                General Crew Call <span className="text-[#B77A42]">*</span>
              </Label>
              {!generalCallError && details.generalCallTime ? (
                <span className="tabular-nums text-[11.5px] font-medium text-[#B77A42]">
                  {formatTimeDisplay(details.generalCallTime)}
                </span>
              ) : null}
            </div>
            <Input
              id="generalCallTime"
              name="generalCallTime"
              type="time"
              value={details.generalCallTime}
              onChange={(e) => onChange({ generalCallTime: e.target.value })}
              onBlur={() => markTouched('generalCallTime')}
              hasError={Boolean(generalCallError)}
              aria-describedby={
                generalCallError ? 'generalCallTime-error' : undefined
              }
            />
            {generalCallError ? (
              <p
                id="generalCallTime-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {generalCallError}
              </p>
            ) : null}
          </div>

          {/* Optional Production Notes */}
          <div className="space-y-1.5 sm:col-span-12">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="productionNotes">
                Production Notes{' '}
                <span className="font-normal text-[#777873]">(Optional)</span>
              </Label>
              <span className="tabular-nums text-[11.5px] text-[#777873]">
                {details.productionNotes.length}/2000
              </span>
            </div>
            <Textarea
              id="productionNotes"
              name="productionNotes"
              rows={3}
              value={details.productionNotes}
              onChange={(e) => onChange({ productionNotes: e.target.value })}
              onBlur={() => markTouched('productionNotes')}
              placeholder="Parking instructions, meal times, safety reminders, or special set notes..."
              hasError={Boolean(notesError)}
              aria-describedby={
                notesError ? 'productionNotes-error' : undefined
              }
            />
            {notesError ? (
              <p
                id="productionNotes-error"
                className="text-[12px] text-[#B43C2E]"
                role="alert"
              >
                {notesError}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
