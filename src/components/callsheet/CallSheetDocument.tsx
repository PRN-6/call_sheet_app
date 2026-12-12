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
      className="print-sheet mx-auto w-full max-w-[820px] rounded-[2px] border border-[#D8D6CE] bg-[#FFFFFF] p-4 shadow-[0_1px_3px_rgba(32,33,31,0.06)] sm:p-9"
    >
      {/* 1. RULED MASTHEAD GRID: Production Name, General Crew Call, Shoot Date, Location */}
      <header className="print-avoid-break border border-[#20211F]">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_210px]">
          <div className="p-4 sm:p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B77A42] print-preserve-color">
              Production Call Sheet
            </p>
            <h1 className="mt-1.5 font-serif text-[26px] font-medium leading-[1.12] tracking-[-0.015em] break-words text-[#20211F] sm:text-[32px]">
              {productionTitle}
            </h1>
          </div>

          {/* Visually prominent General Crew Call cell joined seamlessly in the masthead grid */}
          <div className="print-preserve-color flex flex-col justify-center border-t border-[#20211F] bg-[#20211F] px-4 py-3.5 text-[#FFFFFF] sm:border-t-0 sm:border-l sm:px-5 sm:py-4 sm:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D7A97B]">
              General Crew Call
            </p>
            <p className="mt-1 font-sans text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#FFFFFF] sm:text-[30px]">
              {formattedGeneralCall}
            </p>
          </div>
        </div>

        {/* Joined Date + Location metadata strip */}
        <div className="grid grid-cols-1 border-t border-[#20211F] sm:grid-cols-12">
          <div className="border-b border-[#20211F]/20 px-4 py-3 sm:col-span-5 sm:border-r sm:border-b-0 sm:px-5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#777873]">
              Shoot Date
            </p>
            <p className="mt-1 text-[13.5px] font-medium text-[#20211F]">
              {formattedDate}
            </p>
          </div>

          <div className="px-4 py-3 sm:col-span-7 sm:px-5">
            <p
              id="doc-location-heading"
              className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#777873]"
            >
              Shooting Location
            </p>
            <p className="mt-1 text-[13.5px] font-medium leading-snug break-words text-[#20211F]">
              {locationText}
            </p>
          </div>
        </div>
      </header>

      {/* 2. SCENE SCHEDULE */}
      <section aria-labelledby="doc-scenes-heading" className="mt-7 sm:mt-8">
        <div className="flex items-baseline justify-between gap-2 border-b-[1.5px] border-[#20211F] pb-1.5">
          <h2
            id="doc-scenes-heading"
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#20211F]"
          >
            Scene Schedule
          </h2>
          <span className="tabular-nums text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#777873]">
            {scenes.length} {scenes.length === 1 ? 'Scene' : 'Scenes'}
          </span>
        </div>

        {scenes.length === 0 ? (
          <p className="border-b border-[#E6E5DF] py-4 text-[13px] italic text-[#777873]">
            No scenes scheduled.
          </p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#20211F]/30 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#777873]">
                <th scope="col" className="w-16 py-2 pr-2 pl-2 sm:w-24">
                  Scene
                </th>
                <th scope="col" className="py-2 px-2">
                  Description
                </th>
                <th
                  scope="col"
                  className="w-20 py-2 pl-2 pr-2 text-right sm:w-28"
                >
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E5DF] text-[13px] sm:text-[13.5px]">
              {scenes.map((scene) => (
                <tr
                  key={scene.id}
                  className="print-avoid-break print-preserve-color even:bg-[#FAF9F6]"
                >
                  <td className="py-2.5 pr-2 pl-2 align-top font-semibold tabular-nums text-[#20211F]">
                    {scene.sceneNumber}
                  </td>
                  <td className="py-2.5 px-2 align-top leading-snug break-words text-[#20211F]">
                    {scene.description}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2 pr-2 text-right align-top font-semibold tabular-nums text-[#20211F]">
                    {formatTimeDisplay(scene.shootingTime)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* 3. CAST */}
      <section aria-labelledby="doc-cast-heading" className="mt-7 sm:mt-8">
        <div className="flex items-baseline justify-between gap-2 border-b-[1.5px] border-[#20211F] pb-1.5">
          <h2
            id="doc-cast-heading"
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#20211F]"
          >
            Cast
          </h2>
          <span className="tabular-nums text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#777873]">
            {cast.length} {cast.length === 1 ? 'Cast Member' : 'Cast Members'}
          </span>
        </div>

        {cast.length === 0 ? (
          <p className="border-b border-[#E6E5DF] py-4 text-[13px] italic text-[#777873]">
            No cast calls listed.
          </p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#20211F]/30 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#777873]">
                <th scope="col" className="w-[36%] py-2 pr-2 pl-2">
                  Actor
                </th>
                <th scope="col" className="w-[36%] py-2 px-2">
                  Character
                </th>
                <th
                  scope="col"
                  className="w-[28%] whitespace-nowrap py-2 pl-2 pr-2 text-right"
                >
                  Call Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E5DF] text-[13px] sm:text-[13.5px]">
              {cast.map((member) => (
                <tr
                  key={member.id}
                  className="print-avoid-break print-preserve-color even:bg-[#FAF9F6]"
                >
                  <td className="py-2.5 pr-2 pl-2 align-top font-medium break-words text-[#20211F]">
                    {member.actorName}
                  </td>
                  <td className="py-2.5 px-2 align-top break-words text-[#777873]">
                    {member.characterName}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2 pr-2 text-right align-top font-semibold tabular-nums text-[#20211F]">
                    {formatTimeDisplay(member.callTime)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* 4. PRODUCTION NOTES (only when provided) */}
      {hasNotes ? (
        <section
          aria-labelledby="doc-notes-heading"
          className="print-avoid-break mt-7 sm:mt-8"
        >
          <div className="border-b-[1.5px] border-[#20211F] pb-1.5">
            <h2
              id="doc-notes-heading"
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#20211F]"
            >
              Production Notes
            </h2>
          </div>
          <p className="pt-3 whitespace-pre-line break-words text-[13px] leading-[1.6] text-[#20211F] sm:text-[13.5px]">
            {shootDetails.productionNotes.trim()}
          </p>
        </section>
      ) : null}

      {/* Minimal document baseline footer */}
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E5DF] pt-2.5 text-[10.5px] uppercase tracking-[0.08em] text-[#777873]">
        <span>{productionTitle}</span>
        <span className="tabular-nums">
          {formattedDate} · Call {formattedGeneralCall}
        </span>
      </footer>
    </article>
  )
}
