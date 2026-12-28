import { Link } from '@tanstack/react-router'
import { Button } from './button'
import { PageBody } from './page-body'
import { PageHeader } from './page-header'
import { PageHeading } from './page-heading'
import { Stack } from './stack'

/** Shown when a URL, or the recipe or category it names, does not exist */
export function NotFoundPage() {
  return (
    <div>
      <PageHeader>
        <PageHeading>Page not found</PageHeading>
      </PageHeader>

      <PageBody>
        <Stack>
          <p className="text-slate-700 dark:text-zinc-300">
            This page does not exist. The recipe may have been moved or deleted.
          </p>

          <Button asChild>
            <Link to="/">Go to the home page</Link>
          </Button>
        </Stack>
      </PageBody>
    </div>
  )
}
