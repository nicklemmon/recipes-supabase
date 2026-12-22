import { Link, useRouter } from '@tanstack/react-router'
import { Button } from './button'
import { Inline } from './inline'
import { PageBody } from './page-body'
import { PageHeader } from './page-header'
import { PageHeading } from './page-heading'
import { Stack } from './stack'

/** Shown when a page fails to load, with ways to try again or leave */
export function ErrorPage() {
  const router = useRouter()

  return (
    <div>
      <PageHeader>
        <PageHeading>Something went wrong</PageHeading>
      </PageHeader>

      <PageBody>
        <Stack>
          <p className="text-slate-700 dark:text-zinc-300">
            We could not load this page. Check your connection, then try again.
          </p>

          <Inline spacing="sm">
            <Button onClick={() => router.invalidate()}>Try again</Button>

            <Button asChild variant="secondary">
              <Link to="/">Go to the home page</Link>
            </Button>
          </Inline>
        </Stack>
      </PageBody>
    </div>
  )
}
