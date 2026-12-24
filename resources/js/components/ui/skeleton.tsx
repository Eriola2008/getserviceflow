import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("glass-surface skeleton-shimmer relative overflow-hidden rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }
