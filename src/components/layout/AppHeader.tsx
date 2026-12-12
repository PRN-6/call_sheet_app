import { Clapperboard, Eye, Printer, Share2 } from 'lucide-react'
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
      <div className="mx-auto flex h-13 max-w-[1040px] items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Brand + Current Production Name */}
        <div className="flex min-w-0 items-center gap-2.5">
          <NavLink
            to="/"
            className="flex shrink-0 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20211F]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#20211F] text-[#B77A42]">
              <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.02em] text-[#20211F]">
              CallSheet
            </span>
          </NavLink>

          <span
            className="hidden text-[#E6E5DF] sm:inline"
            aria-hidden="true"
          >
            /
          </span>
          <span
            className="hidden truncate text-[13px] font-medium text-[#777873] sm:inline sm:max-w-[180px] md:max-w-[240px]"
            title={displayTitle}
          >
            {displayTitle}
          </span>
        </div>

        {/* Center: Editor / Preview segmented navigation */}
        <nav
          aria-label="Primary workspace navigation"
          className="flex items-center rounded-md border border-[#E6E5DF] bg-[#FAF9F6] p-0.5"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              cn(
                'rounded-[4px] px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20211F]',
                isActive
                  ? 'bg-[#FFFFFF] text-[#20211F] shadow-[0_1px_2px_rgba(32,33,31,0.06)]'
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
                'rounded-[4px] px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20211F]',
                isActive
                  ? 'bg-[#FFFFFF] text-[#20211F] shadow-[0_1px_2px_rgba(32,33,31,0.06)]'
                  : 'text-[#777873] hover:text-[#20211F]',
              )
            }
          >
            Preview
          </NavLink>
        </nav>

        {/* Right: Save status + Share + Primary action */}
        <div className="flex shrink-0 items-center gap-2">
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
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
