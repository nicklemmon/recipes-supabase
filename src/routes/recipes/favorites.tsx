import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useIsAuthenticated } from '../../hooks/use-is-authenticated'
import { RecipeEditLink } from '../../components/recipe-edit-link'
import { SrOnly } from '../../components/sr-only'
import { PageHeader } from '../../components/page-header'
import { PageHeading } from '../../components/page-heading'
import { PageBody } from '../../components/page-body'
import { TableLink } from '../../components/table-link'
import { RecipeTablePending } from '../../components/recipe-table-pending'
import { RecipeRating } from '../../components/recipe-rating'
import { cn, title } from '../../helpers/dom'
import { DietaryPreferenceSummary } from '../../components/dietary-preference-summary'
import { findDietaryPrefLabel } from '../../helpers/dietary-preferences'
import { categoriesQueryOptions } from '../../queries/categories'
import { subcategoriesQueryOptions } from '../../queries/subcategories'
import { dietaryPreferencesQueryOptions } from '../../queries/dietary-preferences'
import { recipesQueryOptions } from '../../queries/recipes'
import { loadQuery } from '../../queries/query-client'

export const Route = createFileRoute('/recipes/favorites')({
  head: () => ({
    meta: [
      {
        title: title(['Favorites', 'Recipes']),
      },
    ],
  }),
  pendingComponent: FavoritesPending,
  loader: async ({ context }) => {
    const [recipes, categories, subCategories, dietaryPreferences] = await Promise.all([
      loadQuery(context.queryClient, recipesQueryOptions({ onlyFavorites: true })),
      loadQuery(context.queryClient, categoriesQueryOptions),
      loadQuery(context.queryClient, subcategoriesQueryOptions()),
      loadQuery(context.queryClient, dietaryPreferencesQueryOptions),
    ])

    return { recipes, categories, subCategories, dietaryPreferences }
  },
  component: RouteComponent,
})

function FavoritesPending() {
  const showActions = useIsAuthenticated()

  return (
    <div>
      <PageHeader>
        <PageHeading>Favorites</PageHeading>
      </PageHeader>
      <PageBody>
        <RecipeTablePending showActions={showActions} />
      </PageBody>
    </div>
  )
}

function RouteComponent() {
  const canEdit = useIsAuthenticated()
  const { data: recipes } = useSuspenseQuery(recipesQueryOptions({ onlyFavorites: true }))
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions)
  const { data: subCategories } = useSuspenseQuery(subcategoriesQueryOptions())
  const { data: dietaryPreferences } = useSuspenseQuery(dietaryPreferencesQueryOptions)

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
        <PageHeading>Favorites</PageHeading>
        <p className="text-slate-700 dark:text-zinc-300">Recipes rated 5 stars</p>
      </PageHeader>

      <PageBody>
        {recipesWithSlugs.length === 0 ? (
          <p className="text-slate-700 dark:text-zinc-300">
            No favorite recipes yet. Rate a recipe 5 stars to see it here.
          </p>
        ) : (
          <div className="border border-x-0 border-slate-200 dark:border-zinc-700">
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
                    <tr key={recipe.id} className="border-b border-slate-200 dark:border-zinc-800">
                      <td className="p-4 max-w-0">
                        <TableLink
                          to="/recipes/$category/$subcategory/$recipe/view"
                          params={{
                            category: recipe.categorySlug,
                            subcategory: recipe.subCategorySlug,
                            recipe: recipe.slug,
                          }}
                          search={{
                            from: 'favorites',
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
        )}
      </PageBody>
    </div>
  )
}
