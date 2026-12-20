import { act } from '@testing-library/react'
import type { Editor } from '@tiptap/react'

/**
 * Adds text at the cursor in a rich text editor. happy-dom cannot type into Tiptap, so this sends
 * the edit to the real editor. The Playwright tests cover real typing.
 */
export function typeInRichTextEditor(element: HTMLElement, text: string) {
  // Tiptap stores the editor on its element
  const { editor } = element as HTMLElement & { editor?: Editor }
  if (!editor) throw Error('No rich text editor found for this element')

  act(() => {
    editor.commands.insertContent(text)
  })
}
