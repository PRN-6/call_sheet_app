import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20211F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        default:
          'bg-[#20211F] text-[#FFFFFF] hover:bg-[#343632] active:bg-[#171816]',
        outline:
          'border border-[#DCDAD2] bg-[#FFFFFF] text-[#20211F] hover:bg-[#FAF9F6] hover:border-[#C5C2B8]',
        ghost:
          'text-[#777873] hover:text-[#20211F] hover:bg-[#ECEAE3]',
        accent:
          'bg-[#B77A42] text-[#FFFFFF] hover:bg-[#A36A36]',
        destructive:
          'bg-[#B43C2E] text-[#FFFFFF] hover:bg-[#9C3226]',
        'destructive-ghost':
          'text-[#777873] hover:text-[#B43C2E] hover:bg-[#B43C2E]/8',
      },
      size: {
        default: 'h-8 px-3 py-1.5',
        sm: 'h-7 px-2.5 text-[12px]',
        lg: 'h-9 px-4 text-[13.5px]',
        icon: 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'
