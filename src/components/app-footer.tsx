import { Citrus } from 'lucide-react'
import { Container } from './container'
import { Inline } from './inline'
import { NAV_ICON_SIZE } from './nav-actions'
import { ROOT_SITE_TITLE } from '../helpers/dom'

/** Site-wide footer shown at the bottom of every page */
export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto py-6 border-t border-slate-100 dark:border-zinc-800 text-sm text-slate-500 dark:text-zinc-400">
      <Container>
        <Inline spacing="xs">
          <Citrus
            size={NAV_ICON_SIZE}
            aria-hidden="true"
            className="text-yellow-600 dark:text-yellow-400"
          />
          <span>
            &copy; {year} {ROOT_SITE_TITLE}
          </span>
        </Inline>
      </Container>
    </footer>
  )
}
