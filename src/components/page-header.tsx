import { Container } from './container'
import { Stack } from './stack'

/** Page header section with a decorative gradient background */
export function PageHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-6 pt-6 md:pb-20 md:pt-14 relative overflow-hidden bg-indigo-50 dark:bg-zinc-900 print:p-0 print:pb-4 print:bg-transparent">
      <div className="print:hidden absolute inset-0 bg-linear-180 from-indigo-50 via-transparent to-blue-100 dark:from-transparent dark:via-transparent dark:to-transparent" />
      <div className="print:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-indigo-200/30 via-transparent to-transparent dark:from-zinc-900/50 dark:via-transparent dark:to-transparent" />
      <Container className="relative print:px-0">
        <Stack className="gap-4 md:gap-6">{children}</Stack>
      </Container>
    </div>
  )
}
