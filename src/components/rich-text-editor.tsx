import { useState } from 'react'
import { Toggle } from '@base-ui/react/toggle'
import { Toolbar } from '@base-ui/react/toolbar'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import { Bold, Heading, Italic, List, ListOrdered, type LucideIcon } from 'lucide-react'
import { canEditAsRichText, richTextExtensions } from '../helpers/rich-text'
import type { MarkdownEditorProps } from '../types/props'
import { FormTextarea } from './form-textarea'

/**
 * Rich text editor that reads and writes Markdown. Shows the Markdown in a plain textarea instead
 * when it has formatting the rich text editor would lose, such as a table.
 */
export function RichTextEditor(props: MarkdownEditorProps) {
  const [isSupported] = useState(() => canEditAsRichText(props.initialValue))

  return isSupported ? <RichText {...props} /> : <MarkdownTextarea {...props} />
}

function RichText({
  id,
  labelledBy,
  describedBy,
  required,
  initialValue,
  onChange,
}: MarkdownEditorProps) {
  const editor = useEditor({
    extensions: richTextExtensions,
    content: initialValue,
    contentType: 'markdown',
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelledBy,
        'aria-describedby': describedBy,
        'aria-required': String(Boolean(required)),
        class:
          'prose dark:prose-invert max-w-none min-h-32 px-4 py-2 text-base md:text-sm text-slate-700 dark:text-zinc-50 focus:outline-0',
      },
    },
    // Tiptap keeps an empty paragraph after a list, which would save as blank lines
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getMarkdown().trimEnd()),
  })

  return (
    <>
      <FormattingToolbar editor={editor} editorId={id} />
      <EditorContent editor={editor} />
    </>
  )
}

function FormattingToolbar({ editor, editorId }: { editor: Editor; editorId: string }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      heading: editor.isActive('heading'),
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      bulletList: editor.isActive('bulletList'),
      orderedList: editor.isActive('orderedList'),
    }),
  })

  return (
    <Toolbar.Root
      aria-label="Formatting"
      aria-controls={editorId}
      className="flex flex-wrap gap-1 p-1 border-b border-slate-300 dark:border-zinc-700"
    >
      <FormatToggle
        label="Heading"
        icon={Heading}
        pressed={active.heading}
        onToggle={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      />
      <FormatToggle
        label="Bold"
        icon={Bold}
        pressed={active.bold}
        onToggle={() => editor.chain().focus().toggleBold().run()}
      />
      <FormatToggle
        label="Italic"
        icon={Italic}
        pressed={active.italic}
        onToggle={() => editor.chain().focus().toggleItalic().run()}
      />
      <FormatToggle
        label="Bulleted list"
        icon={List}
        pressed={active.bulletList}
        onToggle={() => editor.chain().focus().toggleBulletList().run()}
      />
      <FormatToggle
        label="Numbered list"
        icon={ListOrdered}
        pressed={active.orderedList}
        onToggle={() => editor.chain().focus().toggleOrderedList().run()}
      />
    </Toolbar.Root>
  )
}

function FormatToggle({
  label,
  icon: Icon,
  pressed,
  onToggle,
}: {
  label: string
  icon: LucideIcon
  pressed: boolean
  onToggle: () => void
}) {
  return (
    <Toolbar.Button
      render={<Toggle pressed={pressed} onPressedChange={onToggle} />}
      aria-label={label}
      title={label}
      // Keeps the cursor in the editor, and the keyboard open on phones
      onMouseDown={(e) => e.preventDefault()}
      className="inline-flex size-9 items-center justify-center rounded-md cursor-pointer transition hover:bg-slate-100 dark:hover:bg-zinc-700 focus:outline-0 focus-visible:ring-2 ring-indigo-700 dark:ring-indigo-500 data-pressed:bg-indigo-100 data-pressed:text-indigo-700 dark:data-pressed:bg-indigo-900 dark:data-pressed:text-indigo-200"
    >
      <Icon aria-hidden className="size-4" />
    </Toolbar.Button>
  )
}

function MarkdownTextarea({
  id,
  labelledBy,
  describedBy,
  required,
  initialValue,
  onChange,
}: MarkdownEditorProps) {
  return (
    <>
      <p className="px-4 pt-2 text-sm text-slate-600 dark:text-zinc-300">
        This text has formatting the editor can't show, so you're editing it as Markdown.
      </p>
      <FormTextarea
        id={id}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-required={required}
        rows={8}
        defaultValue={initialValue}
        onChange={(e) => onChange(e.target.value)}
        className="border-0 bg-transparent dark:bg-transparent focus-visible:ring-0"
      />
    </>
  )
}
