import { Printer, Share2 } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import type { DraftSaveState } from '@/hooks/useCallSheetDraft'
import { formatSavedTimestamp } from '@/lib/formatting'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface AppHeaderProps {
  productionName: string
  saveState: DraftSaveState
  updatedAt: string
  isPreview: boolean
  onOpenShare: () => void
  onNavigatePreview: () => void
  onPrint: () => void
}

export function AppHeader({
  productionName,
  saveState,
  updatedAt,
  isPreview,
  onOpenShare,
  onNavigatePreview,
  onPrint,
}: AppHeaderProps) {
  const displayTitle = productionName.trim() || 'Untitled Production'
  const savedTime = formatSavedTimestamp(updatedAt)

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E5DF] bg-[#FFFFFF] print:hidden">
      <div className="mx-auto flex h-12 max-w-[1000px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Pure typographic wordmark + production context */}
        <div className="flex min-w-0 items-center gap-3">
          <NavLink
            to="/"
            className="flex shrink-0 items-center gap-2 rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20211F]"
          >
            <span
              className="h-3.5 w-[2.5px] bg-[#B77A42]"
              aria-hidden="true"
            />
            <span className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#20211F]">
              CallSheet
            </span>
          </NavLink>

          <span
            className="hidden h-3.5 w-[1px] bg-[#E6E5DF] sm:inline-block"
            aria-hidden="true"
          />

          <span
            className="hidden truncate text-[13px] font-normal text-[#777873] sm:inline sm:max-w-[190px] md:max-w-[260px]"
            title={displayTitle}
          >
            {displayTitle}
          </span>
        </div>

        {/* Center/Right: Hairline underline navigation + status + actions */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <nav
            aria-label="Primary workspace navigation"
            className="flex h-12 items-stretch gap-4"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'relative flex items-center text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none',
                  isActive
                    ? 'text-[#20211F] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#20211F]'
                    : 'text-[#777873] hover:text-[#20211F]',
                )
              }
            >
              Editor
            </NavLink>
            <NavLink
              to="/preview"
              className={({ isActive }) =>
                cn(
                  'relative flex items-center text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none',
                  isActive
                    ? 'text-[#20211F] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#20211F]'
                    : 'text-[#777873] hover:text-[#20211F]',
                )
              }
            >
              Preview
            </NavLink>
          </nav>

          <span
            className="hidden h-3.5 w-[1px] bg-[#E6E5DF] md:inline-block"
            aria-hidden="true"
          />

          <div
            className="hidden items-center gap-1.5 text-[12px] text-[#777873] md:flex"
            aria-live="polite"
            title={
              saveState === 'saved'
                ? `Draft stored locally in this browser${savedTime ? ` (${savedTime})` : ''}`
                : saveState === 'unavailable'
                  ? 'Local storage unavailable; changes exist in this tab only'
                  : 'Could not write draft to local storage'
            }
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                saveState === 'saved'
                  ? 'bg-[#4E7A56]'
                  : saveState === 'unavailable'
                    ? 'bg-[#B77A42]'
                    : 'bg-[#B43C2E]',
              )}
              aria-hidden="true"
            />
            <span>
              {saveState === 'saved'
                ? 'Saved locally'
                : saveState === 'unavailable'
                  ? 'Session only'
                  : 'Save error'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenShare}
              aria-label="Share call sheet link"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Share</span>
            </Button>

            {isPreview ? (
              <Button type="button" size="sm" onClick={onPrint}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print</span>
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                className="hidden sm:inline-flex"
                onClick={onNavigatePreview}
              >
                <span>Preview</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
