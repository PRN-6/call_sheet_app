import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Check, Copy, ExternalLink } from 'lucide-react'
import type { CallSheet } from '@/types/callsheet'
import { buildShareUrl } from '@/lib/sharing'
import { hasValidationErrors, validateShootDetails } from '@/lib/validation'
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

interface ShareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  callSheet: CallSheet
  onFixInEditor?: () => void
}

export function ShareDialog({
  open,
  onOpenChange,
  callSheet,
  onFixInEditor,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  useEffect(() => {
    if (!open) {
      setCopied(false)
      setCopyFailed(false)
    }
  }, [open])

  const detailErrors = useMemo(
    () => validateShootDetails(callSheet.shootDetails),
    [callSheet.shootDetails],
  )
  const isShareReady = !hasValidationErrors(detailErrors)

  const shareUrl = useMemo(() => {
    if (!isShareReady) return ''
    return buildShareUrl(callSheet)
  }, [callSheet, isShareReady])

  const handleCopy = async () => {
    if (!shareUrl) return
    setCopyFailed(false)
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopyFailed(true)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Share Call Sheet</DialogTitle>
          <DialogDescription>
            Generate a read-only link that anyone on set can open without signing in.
          </DialogDescription>
        </DialogHeader>

        {!isShareReady ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-md border border-[#B43C2E]/25 bg-[#B43C2E]/5 p-3 text-[13px] text-[#20211F]">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B43C2E]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium">
                  Complete required shoot details before sharing
                </p>
                <ul className="list-disc space-y-0.5 pl-4 text-[12.5px] text-[#777873]">
                  {Object.values(detailErrors)
                    .filter(Boolean)
                    .map((msg) => (
                      <li key={msg}>{msg}</li>
                    ))}
                </ul>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
              {onFixInEditor ? (
                <Button
                  type="button"
                  onClick={() => {
                    onOpenChange(false)
                    onFixInEditor()
                  }}
                >
                  Complete in Editor
                </Button>
              ) : null}
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="share-url-input">Read-only Share Link</Label>
              <div className="flex gap-2">
                <Input
                  id="share-url-input"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  className="font-mono text-[12px] text-[#777873]"
                />
                <Button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </Button>
              </div>
              {copyFailed ? (
                <p className="text-[12px] text-[#B43C2E]">
                  Clipboard access was blocked. Select the URL above and copy manually.
                </p>
              ) : null}
            </div>

            <div className="rounded-md border border-[#E6E5DF] bg-[#FAF9F6] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#777873]">
              This link embeds a read-only snapshot directly in the URL hash—there is no backend server. Later edits in your browser will not update previously shared links.
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                asChild
              >
                <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Read-Only View</span>
                </a>
              </Button>
              <Button
                type="button"
                variant="default"
                onClick={() => onOpenChange(false)}
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
