import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { CastMember } from '@/types/callsheet'
import { formatTimeDisplay } from '@/lib/formatting'
import { Button } from '@/components/ui/button'
import { CastFormDialog } from '@/components/cast/CastFormDialog'

interface CastSectionProps {
  cast: CastMember[]
  generalCallTime: string
  onAddCastMember: (values: Omit<CastMember, 'id'>) => void
  onUpdateCastMember: (id: string, values: Omit<CastMember, 'id'>) => void
  onDeleteCastMember: (member: CastMember) => void
}

export function CastSection({
  cast,
  generalCallTime,
  onAddCastMember,
  onUpdateCastMember,
  onDeleteCastMember,
}: CastSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<CastMember | null>(null)

  const defaultCallTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(generalCallTime)
    ? generalCallTime
    : '07:00'

  const openCreateDialog = () => {
    setEditingMember(null)
    setDialogOpen(true)
  }

  const openEditDialog = (member: CastMember) => {
    setEditingMember(member)
    setDialogOpen(true)
  }

  const handleFormSubmit = (values: Omit<CastMember, 'id'>) => {
    if (editingMember) {
      onUpdateCastMember(editingMember.id, values)
    } else {
      onAddCastMember(values)
    }
  }

  return (
    <section
      aria-labelledby="cast-section-heading"
      className="space-y-3 border-t border-[#E6E5DF] pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="tabular-nums text-[11px] font-semibold tracking-[0.08em] text-[#B77A42]">
            03
          </span>
          <h2
            id="cast-section-heading"
            className="text-[14px] font-semibold tracking-[-0.01em] text-[#20211F]"
          >
            Cast Calls
          </h2>
          <span className="tabular-nums text-[12px] text-[#777873]">
            {cast.length} {cast.length === 1 ? 'member' : 'members'}
          </span>
          <span className="hidden text-[12px] text-[#777873] sm:inline">
            · Sorted by call time
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openCreateDialog}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Cast Member</span>
        </Button>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-[#DCDAD2] bg-[#FFFFFF]">
        {cast.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-[13.5px] font-medium text-[#20211F]">
              No cast members listed
            </p>
            <p className="mt-1 text-[12.5px] text-[#777873]">
              Add actors, characters, and individual call times for the shoot day.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={openCreateDialog}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add First Cast Member</span>
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6E5DF] bg-[#FAF9F6] text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#777873]">
                    <th scope="col" className="px-3.5 py-2">
                      Actor
                    </th>
                    <th scope="col" className="px-3.5 py-2">
                      Character
                    </th>
                    <th scope="col" className="w-[120px] px-3.5 py-2">
                      Call Time
                    </th>
                    <th scope="col" className="w-[84px] px-3.5 py-2 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E5DF] text-[13.5px]">
                  {cast.map((member) => (
                    <tr
                      key={member.id}
                      className="transition-colors duration-100 hover:bg-[#FAF9F6]"
                    >
                      <td className="px-3.5 py-2.5 font-medium break-words text-[#20211F]">
                        {member.actorName}
                      </td>
                      <td className="px-3.5 py-2.5 break-words text-[#777873]">
                        {member.characterName}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 font-medium tabular-nums text-[#20211F]">
                        {formatTimeDisplay(member.callTime)}
                      </td>
                      <td className="px-3.5 py-1.5 text-right">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEditDialog(member)}
                            aria-label={`Edit ${member.actorName}`}
                            title="Edit cast member"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="destructive-ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => onDeleteCastMember(member)}
                            aria-label={`Delete ${member.actorName}`}
                            title="Delete cast member"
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
              {cast.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-[13.5px] font-medium text-[#20211F]">
                        {member.actorName}
                      </span>
                      <span className="text-[12.5px] text-[#777873]">
                        {member.characterName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] font-medium tabular-nums text-[#B77A42]">
                      {formatTimeDisplay(member.callTime)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEditDialog(member)}
                      aria-label={`Edit ${member.actorName}`}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="destructive-ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onDeleteCastMember(member)}
                      aria-label={`Delete ${member.actorName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <CastFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialMember={editingMember}
        defaultCallTime={defaultCallTime}
        onSubmit={handleFormSubmit}
      />
    </section>
  )
}
