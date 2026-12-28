import { cn } from '../helpers/dom'
import { Button } from './button'

export const NAV_ICON_SIZE = 16

/** Icon button styled for use in the nav bar */
export function NavButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="secondary"
      className={cn(
        // Large enough to tap, smaller for a mouse
        'size-11 md:pointer-fine:size-8 font-medium cursor-pointer rounded-lg p-2 shadow-md shadow-indigo-200 dark:shadow-zinc-900',
        'focus-visible:ring-indigo-700 dark:focus-visible:ring-indigo-400',
        className,
      )}
      {...props}
    />
  )
}
