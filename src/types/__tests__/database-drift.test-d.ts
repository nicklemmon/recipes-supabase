import { describe, expectTypeOf, it } from 'vitest'
import type { z } from 'zod'
import type { Tables } from '../database.gen'
import type { CategorySchema } from '../categories'
import type { DietaryPreferenceSchema } from '../dietary-preferences'
import type { RecipeSchema } from '../recipes'
import type { SubcategorySchema } from '../subcategories'

// Type-only test (the .test-d.ts name keeps Vitest from listing it as a passing test).
// These checks run during `npm run type-check`. They compare the app's Zod schemas with the
// types generated from the database (`npm run db:types`), so the two can't drift apart quietly.

describe('Zod schemas match the database', () => {
  it('has the same columns as each table', () => {
    expectTypeOf<keyof z.input<typeof CategorySchema>>().toEqualTypeOf<keyof Tables<'categories'>>()
    expectTypeOf<keyof z.input<typeof SubcategorySchema>>().toEqualTypeOf<
      keyof Tables<'subcategories'>
    >()
    expectTypeOf<keyof z.input<typeof DietaryPreferenceSchema>>().toEqualTypeOf<
      keyof Tables<'dietary_preferences'>
    >()
    expectTypeOf<keyof z.input<typeof RecipeSchema>>().toEqualTypeOf<keyof Tables<'recipes'>>()
  })

  it('accepts every row the database can return', () => {
    expectTypeOf<Tables<'dietary_preferences'>>().toExtend<
      z.input<typeof DietaryPreferenceSchema>
    >()

    // Known gaps: these tables allow nulls in columns the app requires (#96). When a migration
    // makes the columns NOT NULL and the types are regenerated, the matching line below stops
    // erroring and TypeScript asks for its @ts-expect-error to be removed.
    // @ts-expect-error -- categories.title, slug and emoji can be null (#96)
    expectTypeOf<Tables<'categories'>>().toExtend<z.input<typeof CategorySchema>>()
    // @ts-expect-error -- subcategories.emoji and category_id can be null (#96)
    expectTypeOf<Tables<'subcategories'>>().toExtend<z.input<typeof SubcategorySchema>>()
    // @ts-expect-error -- recipes.title, category_id, subcategory_id, ingredients_md, directions_md and dietary_pref can be null (#96)
    expectTypeOf<Tables<'recipes'>>().toExtend<z.input<typeof RecipeSchema>>()
  })

  // The @ts-expect-error lines above hide every error on their line, so they would also hide a
  // new type change in these tables. These checks leave out only the #96 columns, unmarked.
  it('matches the database types for the columns outside #96', () => {
    type CategoryGaps = 'title' | 'slug' | 'emoji'
    expectTypeOf<Omit<Tables<'categories'>, CategoryGaps>>().toExtend<
      Omit<z.input<typeof CategorySchema>, CategoryGaps>
    >()

    type SubcategoryGaps = 'emoji' | 'category_id'
    expectTypeOf<Omit<Tables<'subcategories'>, SubcategoryGaps>>().toExtend<
      Omit<z.input<typeof SubcategorySchema>, SubcategoryGaps>
    >()

    type RecipeGaps =
      | 'title'
      | 'category_id'
      | 'subcategory_id'
      | 'ingredients_md'
      | 'directions_md'
      | 'dietary_pref'
    expectTypeOf<Omit<Tables<'recipes'>, RecipeGaps>>().toExtend<
      Omit<z.input<typeof RecipeSchema>, RecipeGaps>
    >()
  })
})
