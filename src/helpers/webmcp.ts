import type { QueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { categoriesQueryOptions } from '../queries/categories'
import { subcategoriesQueryOptions } from '../queries/subcategories'
import { recipesQueryOptions } from '../queries/recipes'
import { type RecipeRouteParams, toRecipeRouteParams } from './recipes'
import type { WebMcpModelContext, WebMcpTool } from '../types/webmcp'

/** The most recipes `search_recipes` returns, so a broad search doesn't flood the agent */
const SEARCH_LIMIT = 50

const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

const SearchRecipesInput = z.object({
  query: z
    .string()
    .optional()
    .describe(
      'Words to find in recipe titles and ingredients. Every word must match. Ignores case.',
    ),
  category: SlugSchema.optional().describe('Only recipes in this category, by its slug'),
  favoritesOnly: z.boolean().optional().describe('Only recipes rated 5 out of 5'),
})

const RecipeRefInput = z.object({
  category: SlugSchema.describe('The category slug, from search_recipes or list_categories'),
  subcategory: SlugSchema.describe('The subcategory slug'),
  recipe: SlugSchema.describe('The recipe slug'),
})

type WebMcpDeps = {
  queryClient: QueryClient
  /** Opens a recipe's page in the app */
  openRecipe: (params: RecipeRouteParams) => Promise<void>
}

/** Turns a Zod schema into the JSON Schema that WebMCP's `inputSchema` expects */
function toInputSchema(schema: z.ZodType) {
  return z.toJSONSchema(schema)
}

function recipePath({ category, subcategory, recipe }: RecipeRouteParams) {
  return `/recipes/${category}/${subcategory}/${recipe}/view`
}

/** Builds the WebMCP tools that let a browser agent find, read and open recipes */
export function createWebMcpTools({ queryClient, openRecipe }: WebMcpDeps): WebMcpTool[] {
  const loadCatalog = () =>
    Promise.all([
      queryClient.fetchQuery(categoriesQueryOptions),
      queryClient.fetchQuery(subcategoriesQueryOptions()),
    ])

  /** Checks that the recipe exists, and returns it */
  async function findRecipe(ref: RecipeRouteParams) {
    const [categories, subcategories] = await loadCatalog()
    const category = categories.find(({ slug }) => slug === ref.category)
    const subcategory = subcategories.find(
      ({ slug, category_id }) => slug === ref.subcategory && category_id === category?.id,
    )

    if (!category || !subcategory) {
      throw new Error(`No subcategory "${ref.subcategory}" in category "${ref.category}"`)
    }

    // Look in the subcategory's list, so a wrong slug gets a clear message instead of the
    // database's "no rows" error
    const recipes = await queryClient.fetchQuery(
      recipesQueryOptions({ categoryId: category.id, subcategoryId: subcategory.id }),
    )
    const recipe = recipes.find(({ slug }) => slug === ref.recipe)

    if (!recipe) {
      throw new Error(`No recipe "${ref.recipe}" in ${ref.category}/${ref.subcategory}`)
    }

    return { recipe, category, subcategory }
  }

  return [
    {
      name: 'list_categories',
      title: 'List recipe categories',
      description:
        'Lists every recipe category and its subcategories, with the slugs other tools take.',
      inputSchema: toInputSchema(z.object({})),
      annotations: { readOnlyHint: true },
      execute: async () => {
        const [categories, subcategories] = await loadCatalog()

        return categories.map((category) => ({
          slug: category.slug,
          title: category.title,
          subcategories: subcategories
            .filter(({ category_id }) => category_id === category.id)
            .map(({ slug, title }) => ({ slug, title })),
        }))
      },
    },
    {
      name: 'search_recipes',
      title: 'Search recipes',
      description: `Finds family recipes by title, ingredient, category or favorite status. Returns up to ${SEARCH_LIMIT} matches, sorted by title, with the slugs get_recipe and open_recipe take. Leave every field out to list all recipes.`,
      inputSchema: toInputSchema(SearchRecipesInput),
      annotations: { readOnlyHint: true },
      execute: async (input) => {
        const { query, category: categorySlug, favoritesOnly } = SearchRecipesInput.parse(input)
        const [categories, subcategories] = await loadCatalog()
        const category = categories.find(({ slug }) => slug === categorySlug)

        if (categorySlug && !category) throw new Error(`No category "${categorySlug}"`)

        const recipes = await queryClient.fetchQuery(
          recipesQueryOptions({
            categoryId: category?.id,
            search: query?.trim() || undefined,
            onlyFavorites: favoritesOnly,
          }),
        )

        const results = recipes.flatMap((recipe) => {
          const params = toRecipeRouteParams({ recipe, categories, subcategories })

          if (!params) return []

          return [
            { title: recipe.title, rating: recipe.rating, ...params, path: recipePath(params) },
          ]
        })

        return {
          total: results.length,
          recipes: results.slice(0, SEARCH_LIMIT),
        }
      },
    },
    {
      name: 'get_recipe',
      title: 'Read a recipe',
      description:
        'Returns one recipe in full: ingredients and directions (as Markdown), source, rating and dietary tags.',
      inputSchema: toInputSchema(RecipeRefInput),
      // Family members write recipes, often pasted from other websites
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: async (input) => {
        const ref = RecipeRefInput.parse(input)
        const { recipe, category, subcategory } = await findRecipe(ref)

        return {
          title: recipe.title,
          category: category.title,
          subcategory: subcategory.title,
          rating: recipe.rating,
          source: recipe.source ?? null,
          dietaryPreferences: recipe.dietary_pref,
          ingredients: recipe.ingredients_md,
          directions: recipe.directions_md,
          path: recipePath(ref),
        }
      },
    },
    {
      name: 'open_recipe',
      title: 'Open a recipe page',
      description: 'Shows a recipe on screen, so the user can read or cook from it.',
      inputSchema: toInputSchema(RecipeRefInput),
      execute: async (input) => {
        const ref = RecipeRefInput.parse(input)
        const { recipe } = await findRecipe(ref)

        await openRecipe(ref)

        return { opened: recipe.title, path: recipePath(ref) }
      },
    },
  ]
}

/**
 * Registers the app's tools with WebMCP, when the browser supports it. Abort the returned
 * controller to remove them.
 */
export function registerWebMcpTools(
  deps: WebMcpDeps,
  modelContext: WebMcpModelContext | undefined = (
    document as Document & { modelContext?: WebMcpModelContext }
  ).modelContext,
) {
  if (!modelContext) return undefined

  const controller = new AbortController()

  for (const tool of createWebMcpTools(deps)) {
    modelContext
      .registerTool(tool, { signal: controller.signal })
      .catch((error: unknown) => console.error(`WebMCP: could not register "${tool.name}"`, error))
  }

  return controller
}
