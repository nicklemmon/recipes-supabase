/** Valid values for spacing props */
export type SpacingProp = '0' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'

/** Props for the editor inside `MarkdownField` */
export type MarkdownEditorProps = {
  /** ID for the editable element */
  id: string
  labelledBy: string
  describedBy: string
  required?: boolean
  /** Only read when the editor first renders */
  initialValue: string
  /** Called with the new Markdown after each edit */
  onChange: (markdown: string) => void
}
