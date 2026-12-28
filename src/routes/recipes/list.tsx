import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useIsAuthenticated } from '../../hooks/use-is-authenticated'
import { RecipeEditLink } from '../../components/recipe-edit-link'
import { SrOnly } from '../../components/sr-only'
import { z } from 'zod'
import { cn, title } from '../../helpers/dom'
import { TableLink } from '../../components/table-link'
import { PageHeader } from '../../components/page-header'
import { PageHeading } from '../../components/page-heading'
import { PageBody } from '../../components/page-body'
import { RecipeTablePending } from '../../components/recipe-table-pending'
import { RecipeRating } from '../../components/recipe-rating'
import { DietaryPreferenceSummary } from '../../components/dietary-preference-summary'
import { Button } from '../../components/button'
import { FormControl } from '../../components/form-control'
import { FormInput } from '../../components/form-input'
import { FormLabel } from '../../components/form-label'
import { Stack } from '../../components/stack'
import { findDietaryPrefLabel } from '../../helpers/dietary-preferences'
import { categoriesQueryOptions } from '../../queries/categories'
import { subcategoriesQueryOptions } from '../../queries/subcategories'
import { dietaryPreferencesQueryOptions } from '../../queries/dietary-preferences'
import { recipesQueryOptions } from '../../queries/recipes'
import { loadQuery } from '../../queries/query-client'

const SearchSchema = z.object({
  s: z.string().optional(),
})

export const Route = createFileRoute('/recipes/list')({
  component: RouteComponent,
  pendingComponent: ListPending,
  head: () => ({
    meta: [
      {
        title: title(['Recipes']),
      },
    ],
  }),
  loader: async ({ context, deps }) => {
    // TanStack Router types deps as {} unless the route module graph is fully inferred here
    const s = (deps as { s?: string }).s || ''
    const search = s || undefined

    const [dietaryPreferences, recipes, categories, subCategories] = await Promise.all([
      loadQuery(context.queryClient, dietaryPreferencesQueryOptions),
      loadQuery(context.queryClient, recipesQueryOptions({ search })),
      loadQuery(context.queryClient, categoriesQueryOptions),
      loadQuery(context.queryClient, subcategoriesQueryOptions()),
    ])

    return {
      searchStr: s,
      dietaryPreferences,
      recipes,
      categories,
      subCategories,
    }
  },
  loaderDeps: ({ search }) => {
    return {
      s: search.s ?? '',
    }
  },
  validateSearch: SearchSchema,
})

function ResultsFor({ searchStr }: { searchStr: string }) {
  if (!searchStr) return <>Showing all recipes</>

  return (
    <>
      Showing results for search <span className="font-bold">&quot;{searchStr}&quot;</span>
    </>
  )
}

function SearchForm({ searchStr }: { searchStr: string }) {
  const navigate = Route.useNavigate()
  const [value, setValue] = useState(searchStr)
  const [shownSearch, setShownSearch] = useState(searchStr)

  // Show the new search after going back or forward. A `key` would do this too, but it rebuilds
  // the input, which loses keyboard focus.
  if (searchStr !== shownSearch) {
    setShownSearch(searchStr)
    setValue(searchStr)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const s = value.trim()

    navigate({ search: { s: s || undefined } })
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="w-full max-w-140">
      <FormControl>
        <FormLabel htmlFor="list-search-input">Search by title or ingredient</FormLabel>

        <div className="flex items-center gap-2">
          <FormInput
            type="search"
            id="list-search-input"
            name="s"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.currentTarget.value)}
          />
          <Button type="submit" className="h-10">
            Search
          </Button>
        </div>
      </FormControl>
    </form>
  )
}

function ListPending() {
  const showActions = useIsAuthenticated()
  const { s } = Route.useSearch()
  const searchStr = s ?? ''

  return (
    <div>
      <PageHeader>
        <PageHeading>Recipes</PageHeading>
      </PageHeader>
      <PageBody>
        <Stack spacing="lg">
          <p className="text-slate-600 dark:text-zinc-400">
            <ResultsFor searchStr={searchStr} /> &mdash; loading...
          </p>
          <RecipeTablePending showActions={showActions} />
        </Stack>
      </PageBody>
    </div>
  )
}

function RouteComponent() {
  const canEdit = useIsAuthenticated()
  const { s } = Route.useSearch()
  const searchStr = s ?? ''
  const search = searchStr || undefined

  const { data: dietaryPreferences } = useSuspenseQuery(dietaryPreferencesQueryOptions)
  const { data: recipes } = useSuspenseQuery(recipesQueryOptions({ search }))
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions)
  const { data: subCategories } = useSuspenseQuery(subcategoriesQueryOptions())

  // Recipes whose category or subcategory can't be found have no URL, so they are left out
  const recipesWithSlugs = recipes.flatMap((recipe) => {
    const categorySlug = categories.find((category) => category.id === recipe.category_id)?.slug
    const subCategorySlug = subCategories.find(
      (subCategory) => subCategory.id === recipe.subcategory_id,
    )?.slug

    if (!categorySlug || !subCategorySlug) return []

    return [{ ...recipe, categorySlug, subCategorySlug }]
  })

  return (
    <div>
      <PageHeader>
        <PageHeading>Recipes</PageHeading>
      </PageHeader>

      <PageBody>
        <Stack spacing="lg">
          <SearchForm searchStr={searchStr} />

          {recipesWithSlugs.length === 0 ? (
            <p className="text-slate-600 dark:text-zinc-400">
              <ResultsFor searchStr={searchStr} /> &mdash; no recipes found. Check the spelling, or
              try fewer words.
            </p>
          ) : (
            <Stack spacing="lg">
              <p className="text-slate-600 dark:text-zinc-400">
                <ResultsFor searchStr={searchStr} /> &mdash; {recipesWithSlugs.length}{' '}
                {recipesWithSlugs.length === 1 ? 'recipe' : 'recipes'} found.
              </p>

              <div className="border border-x-0 border-slate-200 dark:border-zinc-700 w-full">
                <table className="w-full table-fixed text-left text-md border-collapse text-slate-700 dark:text-zinc-300">
                  <caption className="sr-only">Recipes</caption>

                  <thead className="border-b-2 border-slate-200 dark:border-zinc-700">
                    <tr>
                      <th
                        className={cn(
                          !canEdit && 'w-[65%]',
                          'md:w-[45%] font-medium p-4 dark:text-zinc-200',
                        )}
                      >
                        Recipe
                      </th>
                      <th className="font-medium p-4 hidden md:table-cell dark:text-zinc-200">
                        Dietary pref.
                      </th>
                      <th
                        className={cn(
                          canEdit && 'w-25 md:w-auto',
                          'font-medium p-4 text-right dark:text-zinc-200',
                        )}
                      >
                        Rating
                      </th>
                      {canEdit && (
                        <th className="w-14">
                          <SrOnly>Actions</SrOnly>
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {recipesWithSlugs.map((recipe) => {
                      return (
                        <tr
                          key={recipe.id}
                          className="border-b border-slate-200 dark:border-zinc-800"
                        >
                          <td className="p-4 max-w-0">
                            <TableLink
                              to="/recipes/$category/$subcategory/$recipe/view"
                              params={{
                                category: recipe.categorySlug,
                                subcategory: recipe.subCategorySlug,
                                recipe: recipe.slug,
                              }}
                              search={{ from: 'search', s: search }}
                            >
                              {recipe.title}
                            </TableLink>
                          </td>

                          <td className="p-4 hidden md:table-cell">
                            <DietaryPreferenceSummary
                              labels={recipe.dietary_pref.map((slug) =>
                                findDietaryPrefLabel(dietaryPreferences, slug),
                              )}
                            />
                          </td>

                          <td className="p-4 text-right">
                            <RecipeRating rating={recipe.rating} compactOnMobile />
                          </td>

                          {canEdit && (
                            <td className="px-1.5 py-2 text-right">
                              <RecipeEditLink
                                recipeTitle={recipe.title}
                                params={{
                                  category: recipe.categorySlug,
                                  subcategory: recipe.subCategorySlug,
                                  recipe: recipe.slug,
                                }}
                              />
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Stack>
          )}
        </Stack>
      </PageBody>
    </div>
  )
}
