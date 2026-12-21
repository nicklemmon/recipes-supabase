import { z } from 'zod'
import { supabase } from '../constants/supabase'
import { UserFacingError } from '../helpers/errors'
import { type NewRecipe, Recipe, RecipeSchema } from '../types/recipes'

const RECIPES_TABLE_ID = 'recipes'

/**
 * Splits a search into words. Characters with a special meaning in a filter or a LIKE pattern
 * separate words too, so people cannot break the query by typing them.
 */
function toSearchWords(search = '') {
  return search.split(/[\s%_*\\",()]+/).filter(Boolean)
}

/** Returns all recipes sorted by title (A to Z, ignoring case), optionally by category and subcategory */
export async function getRecipes({
  categoryId,
  subcategoryId,
  search,
  onlyFavorites,
}: {
  categoryId?: number
  subcategoryId?: number
  search?: string
  onlyFavorites?: boolean
} = {}) {
  let query = supabase.from(RECIPES_TABLE_ID).select('*')

  if (categoryId) {
    query = query.eq('category_id', categoryId)
  }

  if (subcategoryId) {
    query = query.eq('subcategory_id', subcategoryId)
  }

  // Every word must appear in the title or the ingredients. Separate `or` filters are combined
  // with "and".
  for (const word of toSearchWords(search)) {
    query = query.or(`title.ilike."%${word}%",ingredients_md.ilike."%${word}%"`)
  }

  if (onlyFavorites) {
    query = query.eq('rating', 5)
  }

  const res = await query.throwOnError()
  const recipes = z.array(RecipeSchema).parse(res.data)

  // Sort here rather than in the query, so the order ignores case whatever the database collation is
  return recipes.toSorted((a, b) =>
    a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }),
  )
}

/** Returns a single recipe by its slug, category ID, and subcategory ID */
export async function getRecipeBySlug({
  slug,
  categoryId,
  subcategoryId,
}: {
  slug: string
  categoryId: number
  subcategoryId: number
}) {
  const res = await supabase
    .from(RECIPES_TABLE_ID)
    .select('*')
    .eq('category_id', categoryId)
    .eq('subcategory_id', subcategoryId)
    .eq('slug', slug)
    .single()
    .throwOnError()

  return RecipeSchema.parse(res.data)
}

/** Returns a single recipe by its id */
export async function getRecipe(id: number) {
  const res = await supabase.from(RECIPES_TABLE_ID).select('*').eq('id', id).single().throwOnError()

  return RecipeSchema.parse(res.data)
}

/** Adds a recipe and returns the created recipe */
export async function addRecipe(recipe: NewRecipe) {
  const res = await supabase
    .from(RECIPES_TABLE_ID)
    .insert([recipe])
    .select()
    .single()
    .throwOnError()

  return RecipeSchema.parse(res.data)
}

/**
 * Throws when a write changed no rows. The database's access rules skip rows the user may not
 * change without reporting an error, so an empty result is the only sign that nothing happened.
 */
function assertRowChanged(rows: unknown[], message: string) {
  if (rows.length === 0) throw new UserFacingError(message)
}

/** Updates a recipe. Throws when nothing was updated. */
export async function updateRecipe(recipe: Partial<Recipe>) {
  const { id } = recipe

  if (!id) throw Error(`No "id" provided in updated recipe`)

  const res = await supabase
    .from(RECIPES_TABLE_ID)
    .update(recipe)
    .eq('id', id)
    .select('id')
    .throwOnError()

  assertRowChanged(res.data, 'The recipe was not updated. Log in and try again.')
}

/** Deletes a single recipe. Throws when nothing was deleted. */
export async function deleteRecipe(id: Recipe['id']) {
  const res = await supabase
    .from(RECIPES_TABLE_ID)
    .delete()
    .eq('id', id)
    .select('id')
    .throwOnError()

  assertRowChanged(res.data, 'The recipe was not deleted. Log in and try again.')
}
