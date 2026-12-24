import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { twMerge } from "tailwind-merge"

const styles = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-45 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary: "bg-teal-800 text-white hover:bg-teal-900",
        ghost: "text-slate-600 hover:bg-black/5",
        outline: "bg-white border border-slate-200 hover:bg-slate-50",
      },
      size: { normal: "h-11 px-4", icon: "size-9" },
    },
    defaultVariants: { variant: "primary", size: "normal" },
  },
)

type Props = ComponentProps<"button"> & VariantProps<typeof styles>

export function Button({ className, variant, size, ...props }: Props) {
  return <button className={twMerge(styles({ variant, size }), className)} {...props} />
}
