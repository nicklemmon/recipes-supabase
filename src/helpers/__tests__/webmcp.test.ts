import { describe, expect, it, vi } from 'vitest'
import { createAppQueryClient } from '../../queries/query-client'
import { registerWebMcpTools } from '../webmcp'
import type { WebMcpModelContext, WebMcpTool } from '../../types/webmcp'

/** A stand-in for the browser's `document.modelContext` that keeps what the page registers */
function fakeModelContext() {
  const registered: { tool: WebMcpTool; signal?: AbortSignal }[] = []
  const modelContext: WebMcpModelContext = {
    registerTool: async (tool, options) => {
      registered.push({ tool, signal: options?.signal })
    },
  }

  return { modelContext, registered }
}

function setup() {
  const { modelContext, registered } = fakeModelContext()
  const openRecipe = vi.fn(async () => {})
  const controller = registerWebMcpTools(
    { queryClient: createAppQueryClient(), openRecipe },
    modelContext,
  )

  async function call(name: string, input: Record<string, unknown> = {}) {
    const entry = registered.find(({ tool }) => tool.name === name)

    if (!entry) throw new Error(`Tool "${name}" was not registered`)

    // WebMCP sends the agent the result as JSON, so check what survives that
    const result = await entry.tool.execute(input, { signal: new AbortController().signal })

    return JSON.parse(JSON.stringify(result))
  }

  return { call, controller, openRecipe, registered }
}

describe('registerWebMcpTools', () => {
  it('does nothing in browsers without WebMCP', () => {
    expect(registerWebMcpTools({ queryClient: createAppQueryClient(), openRecipe: vi.fn() })).toBe(
      undefined,
    )
  })

  it('removes every tool when the controller aborts', () => {
    const { controller, registered } = setup()

    controller?.abort()

    expect(registered.length).toBeGreaterThan(0)
    expect(registered.every(({ signal }) => signal?.aborted)).toBe(true)
  })
})

describe('list_categories', () => {
  it('lists categories with their subcategories', async () => {
    const { call } = setup()

    expect(await call('list_categories')).toEqual([
      {
        slug: 'desserts',
        title: 'Desserts',
        subcategories: [{ slug: 'cookies', title: 'Cookies' }],
      },
      { slug: 'dinner', title: 'Dinner', subcategories: [{ slug: 'pasta', title: 'Pasta' }] },
    ])
  })
})

describe('search_recipes', () => {
  it('finds recipes by title and gives the path to each', async () => {
    const { call } = setup()

    const result = await call('search_recipes', { query: 'cookies' })

    expect(result.recipes.map((recipe: { path: string }) => recipe.path)).toEqual([
      '/recipes/desserts/cookies/chocolate-chip-cookies/view',
      '/recipes/desserts/cookies/sugar-cookies/view',
    ])
  })

  it('finds only favorites', async () => {
    const { call } = setup()

    const result = await call('search_recipes', { favoritesOnly: true })

    expect(result.recipes.map((recipe: { title: string }) => recipe.title)).toEqual([
      'Chocolate Chip Cookies',
    ])
  })

  it('finds recipes in one category', async () => {
    const { call } = setup()

    const result = await call('search_recipes', { category: 'dinner' })

    expect(result.recipes.map((recipe: { title: string }) => recipe.title)).toEqual(['Spaghetti'])
  })

  it('rejects a category that does not exist', async () => {
    const { call } = setup()

    await expect(call('search_recipes', { category: 'brunch' })).rejects.toThrow(
      'No category "brunch"',
    )
  })
})

describe('get_recipe', () => {
  it('returns the ingredients and directions', async () => {
    const { call } = setup()

    const recipe = await call('get_recipe', {
      category: 'desserts',
      subcategory: 'cookies',
      recipe: 'sugar-cookies',
    })

    expect(recipe).toMatchObject({
      title: 'Sugar Cookies',
      ingredients: 'Flour\nSugar',
      directions: 'Roll and bake',
    })
  })

  it('rejects a recipe that is not in the subcategory', async () => {
    const { call } = setup()

    await expect(
      call('get_recipe', { category: 'dinner', subcategory: 'pasta', recipe: 'sugar-cookies' }),
    ).rejects.toThrow('No recipe "sugar-cookies" in dinner/pasta')
  })
})

describe('open_recipe', () => {
  it('opens the recipe page', async () => {
    const { call, openRecipe } = setup()
    const ref = { category: 'desserts', subcategory: 'cookies', recipe: 'sugar-cookies' }

    expect(await call('open_recipe', ref)).toEqual({
      opened: 'Sugar Cookies',
      path: '/recipes/desserts/cookies/sugar-cookies/view',
    })
    expect(openRecipe).toHaveBeenCalledWith(ref)
  })

  it('does not navigate to a recipe that does not exist', async () => {
    const { call, openRecipe } = setup()

    await expect(
      call('open_recipe', { category: 'desserts', subcategory: 'cookies', recipe: 'brownies' }),
    ).rejects.toThrow()
    expect(openRecipe).not.toHaveBeenCalled()
  })
})
