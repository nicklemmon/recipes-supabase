import { AlertDialog } from '@base-ui/react/alert-dialog'
import type { useUnsavedChanges } from '../hooks/use-unsaved-changes'
import { Button } from './button'
import { Inline } from './inline'
import { Stack } from './stack'

type UnsavedChangesDialogProps = {
  blocker: ReturnType<typeof useUnsavedChanges>['blocker']
}

/** Asks before leaving a form that has unsaved changes */
export function UnsavedChangesDialog({ blocker }: UnsavedChangesDialogProps) {
  return (
    <AlertDialog.Root
      open={blocker.status === 'blocked'}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.()
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-lg" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-3xl border border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-lg outline-none">
          <Stack>
            <AlertDialog.Title className="font-bold text-slate-800 dark:text-zinc-50 text-xl">
              Leave without saving?
            </AlertDialog.Title>

            <AlertDialog.Description className="text-slate-600 dark:text-zinc-400">
              Your changes to this recipe will be lost.
            </AlertDialog.Description>

            <Inline spacing="sm">
              <AlertDialog.Close render={<Button>Keep editing</Button>} />

              <Button variant="destructive" onClick={() => blocker.proceed?.()}>
                Leave
              </Button>
            </Inline>
          </Stack>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
