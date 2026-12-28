import { cn } from '../helpers/dom'
import { Button } from './button'

export const NAV_ICON_SIZE = 16

/** Icon button styled for use in the nav bar */
export function NavButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="secondary"
      size="icon"
      className={cn(
        // Large enough to tap, smaller for a mouse
        'size-11 md:pointer-fine:size-8 font-medium shadow-md',
        'focus-visible:ring-indigo-700 dark:focus-visible:ring-indigo-400',
        className,
      )}
      {...props}
    />
  )
}
