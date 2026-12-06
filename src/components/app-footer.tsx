import { Citrus } from 'lucide-react'
import { Container } from './container'
import { Inline } from './inline'

/** Site-wide footer shown at the bottom of every page */
export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto py-6 border-t border-slate-100 dark:border-zinc-800 text-sm text-slate-500 dark:text-zinc-400">
      <Container>
        <Inline spacing="xs">
          <Citrus size={16} aria-hidden="true" className="text-yellow-600 dark:text-yellow-400" />
          <span>&copy; {year} Lemfamy Recipes</span>
        </Inline>
      </Container>
    </footer>
  )
}
