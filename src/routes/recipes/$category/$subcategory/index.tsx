import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useIsAuthenticated } from '../../../../hooks/use-is-authenticated'
import { RecipeEditLink } from '../../../../components/recipe-edit-link'
import { SrOnly } from '../../../../components/sr-only'
import { DietaryPreferenceSummary } from '../../../../components/dietary-preference-summary'
import { findDietaryPrefLabel } from '../../../../helpers/dietary-preferences'
import { cn, title } from '../../../../helpers/dom'
import { PageBody } from '../../../../components/page-body'
import { PageHeader } from '../../../../components/page-header'
import { PageHeading } from '../../../../components/page-heading'
import { PageBackLink } from '../../../../components/page-actions'
import { RecipeRating } from '../../../../components/recipe-rating'
import { TableLink } from '../../../../components/table-link'
import { RecipeTablePending } from '../../../../components/recipe-table-pending'
import { categoryBySlugQueryOptions } from '../../../../queries/categories'
import { subcategoryBySlugQueryOptions } from '../../../../queries/subcategories'
import { dietaryPreferencesQueryOptions } from '../../../../queries/dietary-preferences'
import { recipesQueryOptions } from '../../../../queries/recipes'
import { loadQuery } from '../../../../queries/query-client'

export const Route = createFileRoute('/recipes/$category/$subcategory/')({
  component: RouteComponent,
  pendingComponent: SubcategoryPending,
  loader: async ({ context, params }) => {
    const { subcategory: subcategorySlug, category: categorySlug } = params

    const [category, subcategory, dietaryPreferences] = await Promise.all([
      loadQuery(context.queryClient, categoryBySlugQueryOptions(categorySlug)),
      loadQuery(context.queryClient, subcategoryBySlugQueryOptions(subcategorySlug)),
      loadQuery(context.queryClient, dietaryPreferencesQueryOptions),
    ])

    const recipes = await loadQuery(
      context.queryClient,
      recipesQueryOptions({ categoryId: category.id, subcategoryId: subcategory.id }),
    )

    return {
      category,
      subcategory,
      recipes,
      dietaryPreferences,
    }
  },
  head: ({ loaderData }) => {
    return {
      meta: [
        {
          title: title([loaderData?.subcategory?.title, loaderData?.category?.title]),
        },
      ],
    }
  },
})

function SubcategoryPending() {
  const showActions = useIsAuthenticated()

  return (
    <div>
      <PageHeader>
        <div className="h-8 w-48 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse" />
      </PageHeader>
      <PageBody>
        <RecipeTablePending showActions={showActions} />
      </PageBody>
    </div>
  )
}

function RouteComponent() {
  const canEdit = useIsAuthenticated()
  const { category: categorySlug, subcategory: subcategorySlug } = Route.useParams()
  const { data: category } = useSuspenseQuery(categoryBySlugQueryOptions(categorySlug))
  const { data: subcategory } = useSuspenseQuery(subcategoryBySlugQueryOptions(subcategorySlug))
  const { data: dietaryPreferences } = useSuspenseQuery(dietaryPreferencesQueryOptions)
  const { data: recipes } = useSuspenseQuery(
    recipesQueryOptions({ categoryId: category.id, subcategoryId: subcategory.id }),
  )

  return (
    <div>
      <PageHeader>
        <PageHeading>{subcategory.title}</PageHeading>

        <PageBackLink to="/recipes/$category" params={{ category: category.slug }}>
          Back to {category.title}
        </PageBackLink>
      </PageHeader>

      <PageBody>
        {recipes.length === 0 ? (
          <p className="text-slate-700 dark:text-zinc-300">
            No <span className="font-bold">&quot;{subcategory.title}&quot;</span> recipes yet.
          </p>
        ) : (
          <div className="border border-x-0 border-slate-200 dark:border-zinc-700">
            <table className="w-full table-fixed text-left text-md border-collapse text-slate-700 dark:text-zinc-300">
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
                    Dietary preferences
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
                {recipes.map((recipe) => {
                  return (
                    <tr key={recipe.id} className="border-b border-slate-200 dark:border-zinc-800">
                      <td className="p-4 max-w-0">
                        <TableLink
                          to="/recipes/$category/$subcategory/$recipe/view"
                          params={{
                            category: category.slug,
                            subcategory: subcategory.slug,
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

                      {canEdit && (
                        <td className="px-1.5 py-2 text-right">
                          <RecipeEditLink
                            recipeTitle={recipe.title}
                            params={{
                              category: category.slug,
                              subcategory: subcategory.slug,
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
