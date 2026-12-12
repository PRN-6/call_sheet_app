import { useMemo, useState } from 'react'
import { AlertTriangle, Check, Copy, Lock, Printer } from 'lucide-react'
import { motion } from 'motion/react'
import { decodeCallSheetFromHash } from '@/lib/sharing'
import { CallSheetDocument } from '@/components/callsheet/CallSheetDocument'
import { Button } from '@/components/ui/button'

interface SharedCallSheetPageProps {
  hash: string
  onExitSharedMode: () => void
}

export function SharedCallSheetPage({
  hash,
  onExitSharedMode,
}: SharedCallSheetPageProps) {
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  const decodeResult = useMemo(() => decodeCallSheetFromHash(hash), [hash])

  const handleCopyLink = async () => {
    setCopyFailed(false)
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopyFailed(true)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#20211F]">
      {/* Minimal Read-Only Shared Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E5DF] bg-[#FFFFFF] print:hidden">
        <div className="mx-auto flex h-12 max-w-[860px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex shrink-0 items-center gap-2">
              <span
                className="h-3.5 w-[2.5px] bg-[#B77A42]"
                aria-hidden="true"
              />
              <span className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#20211F]">
                CallSheet
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[3px] border border-[#E6E5DF] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#777873]">
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Read-only</span>
            </span>
          </div>

          {decodeResult.ok ? (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Copy Link</span>
                    <span className="sm:hidden">Copy</span>
                  </>
                )}
              </Button>
              <Button type="button" size="sm" onClick={handlePrint}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print</span>
              </Button>
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-[860px] px-3 py-5 sm:px-6 sm:py-8">
        {!decodeResult.ok ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="alert"
            className="mx-auto mt-6 max-w-[500px] rounded-[4px] border border-[#DCDAD2] bg-[#FFFFFF] p-6"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[#B43C2E]/10 text-[#B43C2E]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-2">
                <h1 className="text-[16px] font-semibold tracking-[-0.01em] text-[#20211F]">
                  Unable to open shared call sheet
                </h1>
                <p className="text-[13.5px] leading-relaxed text-[#777873]">
                  {decodeResult.error}
                </p>
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onExitSharedMode}
                  >
                    Open CallSheet Editor
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {copyFailed ? (
              <p className="mb-3 text-right text-[12px] text-[#B43C2E] print:hidden">
                Could not copy link automatically. Copy the URL directly from your address bar.
              </p>
            ) : null}

            <CallSheetDocument callSheet={decodeResult.data} />

            <p className="mt-4 text-center text-[11.5px] text-[#777873] print:hidden">
              Shared read-only call sheet loaded from link. No editing access is exposed in this view.
            </p>
          </motion.div>
        )}
      </main>
    </div>
  )
}
