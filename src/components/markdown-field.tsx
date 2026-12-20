import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import type { MarkdownEditorProps } from '../types/props'
import { FormControl } from './form-control'
import { FormLabel } from './form-label'

// The editor is large, so only the pages that edit recipes download it
const Editor = lazy<React.ComponentType<MarkdownEditorProps>>(() =>
  import('./rich-text-editor').then((module) => ({ default: module.RichTextEditor })),
)

type MarkdownFieldProps = {
  id: string
  name: string
  label: string
  defaultValue?: string
  required?: boolean
  disabled?: boolean
}

/**
 * Labelled form field for editing Markdown. A hidden textarea holds the value, so the field works
 * with `FormData`, `required` and form resets like any other input.
 */
export function MarkdownField({
  id,
  name,
  label,
  defaultValue = '',
  required,
  disabled,
}: MarkdownFieldProps) {
  // Kept from the first render, so a background refetch cannot change the saved value unseen
  const [initialValue] = useState(defaultValue)
  const [error, setError] = useState('')
  const [resetCount, setResetCount] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const labelId = `${id}-label`
  const errorId = `${id}-error`

  const connectTextarea = useCallback((textarea: HTMLTextAreaElement) => {
    const form = textarea.form
    const handleReset = () => {
      setError('')
      setResetCount((count) => count + 1)
    }

    textareaRef.current = textarea
    form?.addEventListener('reset', handleReset)

    return () => {
      textareaRef.current = null
      form?.removeEventListener('reset', handleReset)
    }
  }, [])

  const handleChange = useCallback((markdown: string) => {
    if (textareaRef.current) textareaRef.current.value = markdown
    setError('')
  }, [])

  const focusEditor = () => document.getElementById(id)?.focus()

  return (
    <FormControl>
      <FormLabel id={labelId} onClick={focusEditor}>
        {label}
      </FormLabel>

      <textarea
        ref={connectTextarea}
        name={name}
        defaultValue={initialValue}
        required={required}
        hidden
        onInvalid={(e) => {
          // The browser cannot show its own message on a hidden field
          e.preventDefault()
          setError(`${label} cannot be empty`)

          const firstInvalid = e.currentTarget.form?.querySelector(':invalid')
          if (firstInvalid === e.currentTarget) focusEditor()
        }}
      />

      <div
        inert={disabled}
        className="w-full bg-white dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-lg text-slate-700 dark:text-zinc-50 focus-within:ring-2 ring-indigo-700 dark:ring-indigo-500 transition inert:opacity-50"
      >
        <Suspense fallback={<div className="min-h-32" />}>
          <Editor
            key={resetCount}
            id={id}
            labelledBy={labelId}
            describedBy={errorId}
            required={required}
            initialValue={initialValue}
            onChange={handleChange}
          />
        </Suspense>
      </div>

      <p id={errorId} role="alert" className="text-sm text-red-700 dark:text-red-400 empty:hidden">
        {error}
      </p>
    </FormControl>
  )
}
