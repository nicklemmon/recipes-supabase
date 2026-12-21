import { cn } from '../helpers/dom'
import { Button } from './button'

export const NAV_ICON_SIZE = 16

/** Icon button styled for use in the nav bar */
export function NavButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="secondary"
      size="icon"
      className={cn('font-medium shadow-md', 'focus-visible:ring-0', className)}
      {...props}
    />
  )
}
