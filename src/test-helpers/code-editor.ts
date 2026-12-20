import { act } from '@testing-library/react'
import { EditorView } from '@codemirror/view'

/**
 * Adds text to the end of a code editor. happy-dom cannot type into CodeMirror, so this sends the
 * edit to the real editor. The Playwright tests cover real typing.
 */
export function typeInCodeEditor(element: HTMLElement, text: string) {
  const view = EditorView.findFromDOM(element)
  if (!view) throw Error('No code editor found for this element')

  act(() => view.dispatch({ changes: { from: view.state.doc.length, insert: text } }))
}
