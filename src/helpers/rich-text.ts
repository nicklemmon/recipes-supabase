import { Markdown, MarkdownManager } from '@tiptap/markdown'
import StarterKit from '@tiptap/starter-kit'
import markdownit from 'markdown-it'

const starterKit = StarterKit.configure({
  // Markdown has no underline
  underline: false,
  link: { openOnClick: false },
})

// The recipe page shows single newlines as line breaks, so the editor has to as well
const markedOptions = { gfm: true, breaks: true }

export const richTextExtensions = [starterKit, Markdown.configure({ markedOptions })]

// The editor turns plain URLs into links, which is fine, so this does the same before comparing
const comparisonRenderer = markdownit({ breaks: true, linkify: true })
comparisonRenderer.linkify.set({ fuzzyLink: false, fuzzyEmail: false })

/** Renders Markdown to HTML, ignoring whitespace and the spacing between list items */
function toComparableHtml(markdown: string) {
  return comparisonRenderer
    .render(markdown)
    .replace(/<li>\s*<p>(.*?)<\/p>/gs, '<li>$1')
    .replace(/\s+/g, ' ')
    .replace(/ ?(<[^>]+>) ?/g, '$1')
    .trim()
}

/**
 * Returns whether the rich text editor can open and save this Markdown without changing how the
 * recipe looks. It cannot for tables, images, checklists and HTML, which it would drop or rewrite.
 */
export function canEditAsRichText(markdown: string) {
  const manager = new MarkdownManager({ extensions: [starterKit], markedOptions })
  const roundTripped = manager.serialize(manager.parse(markdown))

  return toComparableHtml(markdown) === toComparableHtml(roundTripped)
}
