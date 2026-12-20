import { useCallback } from 'react'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { markdown } from '@codemirror/lang-markdown'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView, keymap } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import type { MarkdownEditorProps } from '../types/props'

const highlightStyle = HighlightStyle.define([
  { tag: tags.heading, class: 'font-bold text-indigo-700 dark:text-indigo-300' },
  { tag: tags.strong, class: 'font-bold' },
  { tag: tags.emphasis, class: 'italic' },
  { tag: tags.strikethrough, class: 'line-through' },
  { tag: [tags.link, tags.url], class: 'text-sky-700 dark:text-sky-300' },
  { tag: tags.monospace, class: 'text-emerald-700 dark:text-emerald-300' },
  // The symbols themselves: #, **, -, 1. and so on
  { tag: tags.processingInstruction, class: 'text-pink-700 dark:text-pink-300' },
])

const theme = EditorView.theme({
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
  '.cm-content': { minHeight: '8rem', padding: '0.5rem 0', caretColor: 'currentColor' },
  '.cm-line': { padding: '0 1rem' },
})

/**
 * Markdown source editor with syntax highlighting. Pressing Enter in a list starts the next item.
 * Tab moves to the next field, so keyboard users cannot get stuck.
 */
export function CodeEditor({
  id,
  labelledBy,
  describedBy,
  required,
  initialValue,
  onChange,
}: MarkdownEditorProps) {
  const mountEditor = useCallback(
    (parent: HTMLDivElement) => {
      const view = new EditorView({
        parent,
        doc: initialValue,
        extensions: [
          history(),
          markdown(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          syntaxHighlighting(highlightStyle),
          theme,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            id,
            'aria-labelledby': labelledBy,
            'aria-describedby': describedBy,
            'aria-required': String(Boolean(required)),
            // CodeMirror turns these off for code, but recipes are prose
            spellcheck: 'true',
            autocorrect: 'on',
            autocapitalize: 'sentences',
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChange(update.state.doc.toString())
          }),
        ],
      })

      return () => view.destroy()
    },
    [id, labelledBy, describedBy, required, initialValue, onChange],
  )

  // 16px text on phones stops iOS Safari zooming in on focus
  return <div ref={mountEditor} className="text-base md:text-sm" />
}
