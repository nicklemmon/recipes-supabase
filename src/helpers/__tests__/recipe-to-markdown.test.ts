import { describe, it, expect } from 'vitest'
import { recipeToMarkdown } from '../recipe-to-markdown'

const RECIPE = {
  title: 'Chocolate Chip Cookies',
  source: 'Grandma',
  rating: 5,
  ingredients_md: '- Flour\n- Sugar\n- Chocolate chips',
  directions_md: '1. Mix\n2. Bake',
}

describe('recipeToMarkdown', () => {
  it('builds a full document with details, ingredients, and directions', () => {
    expect(
      recipeToMarkdown({
        recipe: RECIPE,
        categoryTitle: 'Desserts',
        subcategoryTitle: 'Cookies',
        dietaryPreferenceLabels: ['Vegan', 'Nut free'],
      }),
    ).toBe(
      [
        '# Chocolate Chip Cookies',
        '',
        '- **Category:** Desserts / Cookies',
        '- **Source:** Grandma',
        '- **Rating:** 5 out of 5',
        '- **Dietary preferences:** Vegan, Nut free',
        '',
        '## Ingredients',
        '',
        '- Flour',
        '- Sugar',
        '- Chocolate chips',
        '',
        '## Directions',
        '',
        '1. Mix',
        '2. Bake',
        '',
      ].join('\n'),
    )
  })

  it('leaves out details that have no value', () => {
    expect(
      recipeToMarkdown({
        recipe: { ...RECIPE, source: null, rating: null },
      }),
    ).toBe(
      [
        '# Chocolate Chip Cookies',
        '',
        '## Ingredients',
        '',
        '- Flour',
        '- Sugar',
        '- Chocolate chips',
        '',
        '## Directions',
        '',
        '1. Mix',
        '2. Bake',
        '',
      ].join('\n'),
    )
  })

  it('treats a blank source as missing', () => {
    expect(recipeToMarkdown({ recipe: { ...RECIPE, source: '   ' } })).not.toContain('Source')
  })

  it('keeps a rating of zero', () => {
    expect(recipeToMarkdown({ recipe: { ...RECIPE, rating: 0 } })).toContain(
      '- **Rating:** 0 out of 5',
    )
  })

  it('shows only the category when there is no subcategory', () => {
    expect(recipeToMarkdown({ recipe: RECIPE, categoryTitle: 'Desserts' })).toContain(
      '- **Category:** Desserts\n',
    )
  })

  it('trims extra blank lines around the ingredients and directions', () => {
    const markdown = recipeToMarkdown({
      recipe: { ...RECIPE, ingredients_md: '\n\nFlour\n\n', directions_md: '\nBake\n\n\n' },
    })

    expect(markdown).toContain('## Ingredients\n\nFlour\n\n## Directions\n\nBake\n')
    expect(markdown.endsWith('Bake\n')).toBe(true)
  })
})
