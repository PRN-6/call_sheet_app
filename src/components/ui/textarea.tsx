import * as React from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          'flex min-h-[82px] w-full rounded-[4px] border bg-[#FFFFFF] px-3 py-2 text-[13.5px] leading-relaxed text-[#20211F] transition-colors placeholder:text-[#777873]/70 focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:bg-[#FAF9F6] disabled:text-[#777873]',
          hasError
            ? 'border-[#B43C2E] focus-visible:border-[#B43C2E] focus-visible:ring-[#B43C2E]'
            : 'border-[#DCDAD2] hover:border-[#C2BFB4] focus-visible:border-[#20211F] focus-visible:ring-[#20211F]',
          className,
        )}
        {...props}
      />
    )
  },
)
Textarea.displayName = 'Textarea'
