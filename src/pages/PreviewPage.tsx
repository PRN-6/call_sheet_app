import { AlertCircle, ArrowLeft, Printer, Share2 } from 'lucide-react'
import { motion } from 'motion/react'
import type { CallSheet } from '@/types/callsheet'
import { hasValidationErrors, validateShootDetails } from '@/lib/validation'
import { CallSheetDocument } from '@/components/callsheet/CallSheetDocument'
import { Button } from '@/components/ui/button'

interface PreviewPageProps {
  callSheet: CallSheet
  onBackToEditor: () => void
  onOpenShare: () => void
  onPrint: () => void
}

export function PreviewPage({
  callSheet,
  onBackToEditor,
  onOpenShare,
  onPrint,
}: PreviewPageProps) {
  const detailErrors = validateShootDetails(callSheet.shootDetails)
  const hasIncompleteHeader = hasValidationErrors(detailErrors)

  return (
    <main className="mx-auto max-w-[860px] px-3 py-5 sm:px-6 sm:py-8">
      {/* Preview Action Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button type="button" variant="outline" size="sm" onClick={onBackToEditor}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Editor</span>
        </Button>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onOpenShare}>
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share Link</span>
          </Button>
          <Button type="button" size="sm" onClick={onPrint}>
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Call Sheet</span>
          </Button>
        </div>
      </div>

      {/* Gentle reminder if core shoot details are missing */}
      {hasIncompleteHeader ? (
        <div
          role="status"
          className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#B77A42]/35 bg-[#FFFFFF] px-4 py-2.5 text-[12.5px] text-[#20211F] print:hidden"
        >
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#B77A42]"
              aria-hidden="true"
            />
            <span>
              Some shoot header fields are incomplete. Complete them before sharing.
            </span>
          </div>
          <button
            type="button"
            onClick={onBackToEditor}
            className="font-medium text-[#B77A42] underline-offset-2 hover:underline cursor-pointer"
          >
            Complete in editor
          </button>
        </div>
      ) : null}

      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      >
        <CallSheetDocument callSheet={callSheet} />
      </motion.div>
    </main>
  )
}
