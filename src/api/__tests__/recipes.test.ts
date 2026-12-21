import { describe, expect, it } from 'vitest'
import { deleteRecipe, getRecipes, updateRecipe } from '../recipes'

describe('getRecipes', () => {
  it('filters by category alone', async () => {
    const recipes = await getRecipes({ categoryId: 2 })

    expect(recipes.map((recipe) => recipe.title)).toEqual(['Spaghetti'])
  })

  it('filters by category and subcategory together', async () => {
    const recipes = await getRecipes({ categoryId: 1, subcategoryId: 10 })

    expect(recipes.map((recipe) => recipe.title)).toEqual([
      'Chocolate Chip Cookies',
      'Sugar Cookies',
    ])
  })
})

describe('writes from a signed-out visitor', () => {
  it('reports that the recipe was not deleted', async () => {
    await expect(deleteRecipe(100)).rejects.toThrow('The recipe was not deleted')
  })

  it('reports that the recipe was not updated', async () => {
    await expect(updateRecipe({ id: 100, title: 'New title' })).rejects.toThrow(
      'The recipe was not updated',
    )
  })
})
