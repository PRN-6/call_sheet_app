import { Calendar, MapPin } from 'lucide-react'
import type { CallSheet } from '@/types/callsheet'
import { formatDateDisplay, formatTimeDisplay } from '@/lib/formatting'
import { sortCastMembers, sortScenes } from '@/lib/sorting'

interface CallSheetDocumentProps {
  callSheet: CallSheet
}

export function CallSheetDocument({ callSheet }: CallSheetDocumentProps) {
  const { shootDetails } = callSheet
  const scenes = sortScenes(callSheet.scenes)
  const cast = sortCastMembers(callSheet.cast)
  const hasNotes = shootDetails.productionNotes.trim().length > 0

  const productionTitle =
    shootDetails.productionName.trim() || 'Untitled Production'
  const locationText = shootDetails.location.trim() || 'Location TBD'
  const formattedDate = formatDateDisplay(shootDetails.shootDate)
  const formattedGeneralCall = formatTimeDisplay(shootDetails.generalCallTime)

  return (
    <article
      aria-label="Production Call Sheet"
      className="print-sheet mx-auto w-full max-w-[820px] rounded-[4px] border border-[#E6E5DF] bg-[#FFFFFF] p-5 shadow-[0_1px_4px_rgba(32,33,31,0.05)] sm:p-10"
    >
      {/* Top document accent bar */}
      <div className="mb-5 h-[2px] w-full bg-[#20211F] print-preserve-color sm:mb-6" />

      {/* 1. HEADER: Production Name, Shoot Date, General Crew Call */}
      <header className="print-avoid-break flex flex-col gap-4 border-b border-[#E6E5DF] pb-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:pb-6">
        <div className="min-w-0 space-y-2">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#B77A42] print-preserve-color">
            Production Call Sheet
          </p>
          <h1 className="font-serif text-[26px] font-medium leading-[1.15] tracking-[-0.015em] break-words text-[#20211F] sm:text-[32px]">
            {productionTitle}
          </h1>
          <div className="flex items-center gap-2 pt-0.5 text-[13.5px] font-medium text-[#20211F]">
            <Calendar
              className="h-3.5 w-3.5 shrink-0 text-[#777873]"
              aria-hidden="true"
            />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Visually prominent General Crew Call block */}
        <div className="print-preserve-color shrink-0 rounded-[3px] bg-[#20211F] px-4 py-3 text-[#FFFFFF] sm:min-w-[192px] sm:px-5 sm:py-3.5 sm:text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D7A97B]">
            General Crew Call
          </p>
          <p className="mt-1 font-sans text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#FFFFFF] sm:text-[28px]">
            {formattedGeneralCall}
          </p>
        </div>
      </header>

      {/* 2. LOCATION */}
      <section
        aria-labelledby="doc-location-heading"
        className="print-avoid-break border-b border-[#E6E5DF] py-4 sm:py-4.5"
      >
        <h2
          id="doc-location-heading"
          className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#777873]"
        >
          Shooting Location
        </h2>
        <div className="mt-1.5 flex items-start gap-2">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B77A42] print-preserve-color"
            aria-hidden="true"
          />
          <p className="text-[14.5px] font-medium leading-snug break-words text-[#20211F]">
            {locationText}
          </p>
        </div>
      </section>

      {/* 3. SCENE SCHEDULE */}
      <section aria-labelledby="doc-scenes-heading" className="py-5 sm:py-6">
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <h2
            id="doc-scenes-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#20211F]"
          >
            Scene Schedule
          </h2>
          <span className="tabular-nums text-[11px] font-medium uppercase tracking-[0.06em] text-[#777873]">
            {scenes.length} {scenes.length === 1 ? 'Scene' : 'Scenes'}
          </span>
        </div>

        {scenes.length === 0 ? (
          <p className="border-t border-[#E6E5DF] py-4 text-[13px] italic text-[#777873]">
            No scenes scheduled.
          </p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="print-preserve-color border-y border-[#20211F]/20 bg-[#FAF9F6] text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#777873]">
                <th scope="col" className="w-16 py-2 pr-2 pl-2.5 sm:w-24 sm:pl-3">
                  Scene
                </th>
                <th scope="col" className="py-2 px-2">
                  Description
                </th>
                <th
                  scope="col"
                  className="w-20 py-2 pl-2 pr-2.5 text-right sm:w-28 sm:pr-3"
                >
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E5DF] text-[13px] sm:text-[13.5px]">
              {scenes.map((scene) => (
                <tr key={scene.id} className="print-avoid-break">
                  <td className="py-2.5 pr-2 pl-2.5 align-top font-semibold tabular-nums text-[#20211F] sm:pl-3">
                    {scene.sceneNumber}
                  </td>
                  <td className="py-2.5 px-2 align-top leading-snug break-words text-[#20211F]">
                    {scene.description}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2 pr-2.5 text-right align-top font-medium tabular-nums text-[#20211F] sm:pr-3">
                    {formatTimeDisplay(scene.shootingTime)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* 4. CAST */}
      <section
        aria-labelledby="doc-cast-heading"
        className="border-t border-[#E6E5DF] py-5 sm:py-6"
      >
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <h2
            id="doc-cast-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#20211F]"
          >
            Cast
          </h2>
          <span className="tabular-nums text-[11px] font-medium uppercase tracking-[0.06em] text-[#777873]">
            {cast.length} {cast.length === 1 ? 'Cast Member' : 'Cast Members'}
          </span>
        </div>

        {cast.length === 0 ? (
          <p className="border-t border-[#E6E5DF] py-4 text-[13px] italic text-[#777873]">
            No cast calls listed.
          </p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="print-preserve-color border-y border-[#20211F]/20 bg-[#FAF9F6] text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#777873]">
                <th scope="col" className="w-[36%] py-2 pr-2 pl-2.5 sm:pl-3">
                  Actor
                </th>
                <th scope="col" className="w-[36%] py-2 px-2">
                  Character
                </th>
                <th
                  scope="col"
                  className="w-[28%] whitespace-nowrap py-2 pl-2 pr-2.5 text-right sm:pr-3"
                >
                  Call Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E5DF] text-[13px] sm:text-[13.5px]">
              {cast.map((member) => (
                <tr key={member.id} className="print-avoid-break">
                  <td className="py-2.5 pr-2 pl-2.5 align-top font-medium break-words text-[#20211F] sm:pl-3">
                    {member.actorName}
                  </td>
                  <td className="py-2.5 px-2 align-top break-words text-[#777873]">
                    {member.characterName}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2 pr-2.5 text-right align-top font-semibold tabular-nums text-[#20211F] sm:pr-3">
                    {formatTimeDisplay(member.callTime)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* 5. PRODUCTION NOTES (only when provided) */}
      {hasNotes ? (
        <section
          aria-labelledby="doc-notes-heading"
          className="print-avoid-break border-t border-[#E6E5DF] pt-5 pb-2 sm:pt-6"
        >
          <h2
            id="doc-notes-heading"
            className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#20211F]"
          >
            Production Notes
          </h2>
          <div className="print-preserve-color rounded-[3px] border border-[#E6E5DF] border-l-[3px] border-l-[#B77A42] bg-[#FAF9F6] px-4 py-3">
            <p className="whitespace-pre-line break-words text-[13px] leading-relaxed text-[#20211F] sm:text-[13.5px]">
              {shootDetails.productionNotes.trim()}
            </p>
          </div>
        </section>
      ) : null}

      {/* Minimal document baseline footer */}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E5DF] pt-3 text-[11px] text-[#777873]">
        <span>{productionTitle}</span>
        <span className="tabular-nums">
          {formattedDate} · Call {formattedGeneralCall}
        </span>
      </footer>
    </article>
  )
}
