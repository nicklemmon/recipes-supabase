import type { Recipe } from '../types/recipes'
import { EmptyCell } from './empty-cell'

/** Only web addresses become links. Anything else, such as `javascript:`, stays plain text. */
function isWebAddress(source: string) {
  return /^https?:\/\//i.test(source) && URL.canParse(source)
}

/** Shows where a recipe came from, as a link when it is a web address */
export function RecipeSource({ source }: { source: Recipe['source'] }) {
  const trimmed = source?.trim()

  if (!trimmed) return <EmptyCell label="No source" />

  if (!isWebAddress(trimmed)) return <span className="wrap-anywhere">{trimmed}</span>

  return (
    <a
      href={trimmed}
      className="wrap-anywhere text-indigo-600 dark:text-indigo-400 underline underline-offset-4"
    >
      {trimmed}
    </a>
  )
}
