import { useRef } from 'react'
import { useBlocker } from '@tanstack/react-router'

/**
 * Stops navigation while a form has unsaved changes. Pass the returned `blocker` to
 * `UnsavedChangesDialog`. Closing or reloading the tab shows the browser's own warning.
 */
export function useUnsavedChanges() {
  // A ref, not state, so navigating straight after a save sees the new value without a render
  const hasChanges = useRef(false)

  const blocker = useBlocker({
    shouldBlockFn: () => hasChanges.current,
    enableBeforeUnload: () => hasChanges.current,
    withResolver: true,
  })

  return {
    blocker,
    markChanged: () => {
      hasChanges.current = true
    },
    markSaved: () => {
      hasChanges.current = false
    },
  }
}
