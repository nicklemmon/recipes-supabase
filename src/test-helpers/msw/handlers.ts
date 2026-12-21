import { http, HttpResponse } from 'msw'
import { CATEGORIES, DIETARY_PREFERENCES, RECIPES, SUBCATEGORIES } from './fixtures'
import type { Recipe } from '../../types/recipes'
import { env } from '../../constants/env'

const supabaseUrl = env.supabaseUrl

/** Mutable recipe list so delete/add tests can change network responses. */
let recipes = structuredClone(RECIPES)

export function resetRecipeStore() {
  recipes = structuredClone(RECIPES)
}

export function getRecipeStore() {
  return recipes
}

function eqParam(value: string | null) {
  if (!value) return null
  return value.startsWith('eq.') ? value.slice(3) : value
}

/**
 * Applies PostgREST `or` filters such as `(title.ilike."%chip%",ingredients_md.ilike."%chip%")`.
 * A row must match at least one condition in every filter.
 */
function matchesOrFilters(row: object, filters: string[]) {
  const values = row as Record<string, unknown>

  return filters.every((filter) =>
    [...filter.matchAll(/(\w+)\.ilike\."%([^"]*)%"/g)].some(([, column, text]) =>
      String(values[column]).toLowerCase().includes(text.toLowerCase()),
    ),
  )
}

function wantsSingle(request: Request) {
  const accept = request.headers.get('Accept') ?? ''
  return accept.includes('application/vnd.pgrst.object+json')
}

/**
 * Whether the request carries a user's token. Signed-out requests send the public client key.
 * Like the real access rules, writes from signed-out visitors change no rows and give no error.
 */
function isSignedIn(request: Request) {
  return request.headers.get('Authorization') !== `Bearer ${env.supabaseClientKey}`
}

function respondRows<T extends object>(request: Request, rows: T[]) {
  if (wantsSingle(request)) {
    if (rows.length === 0) {
      return HttpResponse.json(
        {
          code: 'PGRST116',
          message: 'JSON object requested, multiple (or no) rows returned',
          details: 'The result contains 0 rows',
        },
        { status: 406 },
      )
    }
    return HttpResponse.json(rows[0] as object)
  }
  return HttpResponse.json(rows as object[])
}

export const handlers = [
  http.get(`${supabaseUrl}/rest/v1/categories`, ({ request }) => {
    const url = new URL(request.url)
    const slug = eqParam(url.searchParams.get('slug'))
    const rows = slug ? CATEGORIES.filter((c) => c.slug === slug) : CATEGORIES
    return respondRows(request, rows)
  }),

  http.get(`${supabaseUrl}/rest/v1/subcategories`, ({ request }) => {
    const url = new URL(request.url)
    const slug = eqParam(url.searchParams.get('slug'))
    const categoryId = eqParam(url.searchParams.get('category_id'))
    let rows = SUBCATEGORIES
    if (slug) rows = rows.filter((s) => s.slug === slug)
    if (categoryId) rows = rows.filter((s) => s.category_id === Number(categoryId))
    return respondRows(request, rows)
  }),

  http.get(`${supabaseUrl}/rest/v1/dietary_preferences`, ({ request }) => {
    return respondRows(request, DIETARY_PREFERENCES)
  }),

  http.get(`${supabaseUrl}/rest/v1/recipes`, ({ request }) => {
    const url = new URL(request.url)
    const slug = eqParam(url.searchParams.get('slug'))
    const categoryId = eqParam(url.searchParams.get('category_id'))
    const subcategoryId = eqParam(url.searchParams.get('subcategory_id'))
    const rating = eqParam(url.searchParams.get('rating'))
    const orFilters = url.searchParams.getAll('or')

    let rows: Recipe[] = recipes
    if (slug) rows = rows.filter((r) => r.slug === slug)
    if (categoryId) rows = rows.filter((r) => r.category_id === Number(categoryId))
    if (subcategoryId) rows = rows.filter((r) => r.subcategory_id === Number(subcategoryId))
    if (rating) rows = rows.filter((r) => r.rating === Number(rating))
    rows = rows.filter((r) => matchesOrFilters(r, orFilters))
    return respondRows(request, rows)
  }),

  http.delete(`${supabaseUrl}/rest/v1/recipes`, ({ request }) => {
    const url = new URL(request.url)
    const id = eqParam(url.searchParams.get('id'))
    const deleted = isSignedIn(request) ? recipes.filter((r) => String(r.id) === id) : []
    recipes = recipes.filter((r) => !deleted.includes(r))
    return respondRows(request, deleted)
  }),

  http.post(`${supabaseUrl}/rest/v1/recipes`, async ({ request }) => {
    const body = (await request.json()) as Recipe | Recipe[]
    const incoming = Array.isArray(body) ? body[0] : body
    const created: Recipe = {
      ...incoming,
      id: incoming.id ?? Math.max(0, ...recipes.map((r) => r.id)) + 1,
      created_at: incoming.created_at ?? '2026-01-02T00:00:00Z',
    }
    recipes = [...recipes, created]
    return respondRows(request, [created])
  }),

  http.patch(`${supabaseUrl}/rest/v1/recipes`, async ({ request }) => {
    const url = new URL(request.url)
    const id = eqParam(url.searchParams.get('id'))
    const body = (await request.json()) as Partial<Recipe>
    if (!isSignedIn(request)) return respondRows(request, [])
    recipes = recipes.map((r) => (String(r.id) === id ? { ...r, ...body } : r))
    const updated = recipes.filter((r) => String(r.id) === id)
    return respondRows(request, updated)
  }),

  // Auth endpoints — default unauthenticated session for public browse tests
  http.get(`${supabaseUrl}/auth/v1/user`, () => {
    return HttpResponse.json({ message: 'not authenticated' }, { status: 401 })
  }),
]
