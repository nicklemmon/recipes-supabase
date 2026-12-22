import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useIsAuthenticated } from '../../hooks/use-is-authenticated'
import { RecipeTableActions } from '../../components/recipe-table-actions'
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
    const titleSearch = s || undefined

    const [dietaryPreferences, recipes, categories, subCategories] = await Promise.all([
      loadQuery(context.queryClient, dietaryPreferencesQueryOptions),
      loadQuery(context.queryClient, recipesQueryOptions({ titleSearch })),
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

function ListPending() {
  const { s } = Route.useSearch()
  const searchStr = s ?? ''

  return (
    <div>
      <PageHeader>
        <PageHeading>Recipes</PageHeading>
      </PageHeader>
      <PageBody>
        <Stack spacing="lg">
          <p className="text-slate-600 dark:text-slate-400">
            Showing results for search <span className="font-bold">&quot;{searchStr}&quot;</span>{' '}
            &mdash; loading...
          </p>
          <RecipeTablePending />
        </Stack>
      </PageBody>
    </div>
  )
}

function RouteComponent() {
  const { s } = Route.useSearch()
  const searchStr = s ?? ''
  const titleSearch = searchStr || undefined

  const { data: dietaryPreferences } = useSuspenseQuery(dietaryPreferencesQueryOptions)
  const { data: recipes } = useSuspenseQuery(recipesQueryOptions({ titleSearch }))
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions)
  const { data: subCategories } = useSuspenseQuery(subcategoriesQueryOptions())
  const canEdit = useIsAuthenticated()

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
        {recipesWithSlugs.length === 0 ? (
          <p className="text-slate-600 dark:text-slate-400">
            Showing results for search <span className="font-bold">&quot;{searchStr}&quot;</span>{' '}
            &mdash; no recipes found.
          </p>
        ) : (
          <Stack spacing="lg">
            <p className="text-slate-600 dark:text-slate-400">
              Showing results for search <span className="font-bold">&quot;{searchStr}&quot;</span>{' '}
              &mdash; {recipesWithSlugs.length}{' '}
              {recipesWithSlugs.length === 1 ? 'recipe' : 'recipes'} found.
            </p>

            <div className="border border-x-0 border-slate-200 dark:border-slate-700 w-full">
              <table className="w-full table-fixed text-left text-md border-collapse text-slate-700 dark:text-slate-300">
                <caption className="sr-only">Recipes</caption>

                <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="md:w-[45%] font-medium p-4 dark:text-slate-200">Recipe</th>
                    <th className="font-medium p-4 hidden md:table-cell dark:text-slate-200">
                      Dietary pref.
                    </th>
                    <th className="w-25 md:w-auto font-medium p-4 text-right dark:text-slate-200">
                      Rating
                    </th>
                    <th className={cn(canEdit ? 'w-24' : 'w-14', 'px-2')}>
                      <SrOnly>Actions</SrOnly>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recipesWithSlugs.map((recipe) => {
                    return (
                      <tr
                        key={recipe.id}
                        className="border-b border-slate-200 dark:border-slate-800"
                      >
                        <td className="p-4 max-w-0">
                          <TableLink
                            to="/recipes/$category/$subcategory/$recipe/view"
                            params={{
                              category: recipe.categorySlug,
                              subcategory: recipe.subCategorySlug,
                              recipe: recipe.slug,
                            }}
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

                        <td className="px-2 py-4">
                          <RecipeTableActions
                            recipeTitle={recipe.title}
                            params={{
                              category: recipe.categorySlug,
                              subcategory: recipe.subCategorySlug,
                              recipe: recipe.slug,
                            }}
                            canEdit={canEdit}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Stack>
        )}
      </PageBody>
    </div>
  )
}
