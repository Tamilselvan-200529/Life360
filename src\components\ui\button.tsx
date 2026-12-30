import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const variants = cva('inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:opacity-50', {
  variants: { variant: {default:'primary', outline:'outline-btn', ghost:'ghost'} },
  defaultVariants: {variant:'default'}
})
type Props=React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof variants> & {asChild?:boolean}
export const Button=React.forwardRef<HTMLButtonElement,Props>(({className,variant,asChild=false,...props},ref)=>{
  const Component=asChild?Slot:'button'
  return <Component className={twMerge(clsx(variants({variant}),className))} ref={ref} {...props}/>
})
Button.displayName='Button'
