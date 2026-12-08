import type { Tables } from '../../types/database.gen'
import { type Category, CategorySchema } from '../../types/categories'
import { type DietaryPreference, DietaryPreferenceSchema } from '../../types/dietary-preferences'
import { type Recipe, RecipeSchema } from '../../types/recipes'
import { type SubCategory, SubcategorySchema } from '../../types/subcategories'

const CREATED_AT = '2026-01-01T00:00:00Z'

// Each factory builds a full database row, typed against the generated Supabase types, so a
// new or renamed column fails the type check until the mocks are updated. It then parses the
// row with the app's Zod schema, so every mock is also data the app accepts.

/** Builds a mock `categories` row */
export function makeCategory(overrides: Partial<Category> = {}): Category {
  const row: Tables<'categories'> = {
    id: 1,
    created_at: CREATED_AT,
    title: 'Desserts',
    slug: 'desserts',
    emoji: '🍰',
    ...overrides,
  }

  return CategorySchema.parse(row)
}

/** Builds a mock `subcategories` row */
export function makeSubcategory(overrides: Partial<SubCategory> = {}): SubCategory {
  const row: Tables<'subcategories'> = {
    id: 10,
    created_at: CREATED_AT,
    title: 'Cookies',
    slug: 'cookies',
    emoji: '🍪',
    category_id: 1,
    ...overrides,
  }

  return SubcategorySchema.parse(row)
}

/** Builds a mock `dietary_preferences` row */
export function makeDietaryPreference(
  overrides: Partial<DietaryPreference> = {},
): DietaryPreference {
  const row: Tables<'dietary_preferences'> = {
    id: 1,
    created_at: CREATED_AT,
    slug: 'vegan',
    label: 'Vegan',
    category: 'lifestyle',
    description: null,
    ...overrides,
  }

  return DietaryPreferenceSchema.parse(row)
}

/** Builds a mock `recipes` row */
export function makeRecipe(overrides: Partial<Recipe> = {}): Recipe {
  const row: Tables<'recipes'> = {
    id: 100,
    created_at: CREATED_AT,
    title: 'Chocolate Chip Cookies',
    slug: 'chocolate-chip-cookies',
    source: null,
    category_id: 1,
    subcategory_id: 10,
    ingredients_md: 'Flour\nSugar',
    directions_md: 'Mix and bake',
    dietary_pref: [],
    rating: null,
    ...overrides,
  }

  return RecipeSchema.parse(row)
}
