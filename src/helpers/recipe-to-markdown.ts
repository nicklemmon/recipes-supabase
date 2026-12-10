import type { Recipe } from '../types/recipes'

export type RecipeToMarkdownInput = {
  recipe: Pick<Recipe, 'title' | 'source' | 'rating' | 'ingredients_md' | 'directions_md'>
  /** Title of the recipe's category, for example "Desserts" */
  categoryTitle?: string
  /** Title of the recipe's subcategory, for example "Cookies" */
  subcategoryTitle?: string
  /** Readable labels for the recipe's dietary preferences, for example ["Vegan"] */
  dietaryPreferenceLabels?: string[]
}

/**
 * Turns a recipe into a standalone Markdown document: a title, a short list of details, then the
 * ingredients and directions.
 *
 * Details with no value (no source, no rating, and so on) are left out rather than shown empty.
 */
export function recipeToMarkdown({
  recipe,
  categoryTitle,
  subcategoryTitle,
  dietaryPreferenceLabels = [],
}: RecipeToMarkdownInput): string {
  const category = [categoryTitle, subcategoryTitle].filter(Boolean).join(' / ')
  const source = recipe.source?.trim()

  const details = [
    category ? `- **Category:** ${category}` : null,
    source ? `- **Source:** ${source}` : null,
    recipe.rating != null ? `- **Rating:** ${recipe.rating} out of 5` : null,
    dietaryPreferenceLabels.length > 0
      ? `- **Dietary preferences:** ${dietaryPreferenceLabels.join(', ')}`
      : null,
  ].filter((line): line is string => line !== null)

  const sections = [
    `# ${recipe.title.trim()}`,
    details.length > 0 ? details.join('\n') : null,
    `## Ingredients\n\n${recipe.ingredients_md.trim()}`,
    `## Directions\n\n${recipe.directions_md.trim()}`,
  ].filter((section): section is string => section !== null)

  return `${sections.join('\n\n')}\n`
}
