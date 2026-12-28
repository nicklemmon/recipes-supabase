import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { z } from 'zod'
import markdownit from 'markdown-it'
import { useState } from 'react'
import { Drawer } from 'vaul'
import DOMPurify from 'dompurify'
import { toast } from 'sonner'
import { deleteRecipe } from '../../../../../api/recipes'
import { DEVICE_CAN_SLEEP } from '../../../../../constants/device'
import { title } from '../../../../../helpers/dom'
import { recipeToMarkdown } from '../../../../../helpers/recipe-to-markdown'
import { RecipeExportMenu } from '../../../../../components/recipe-export-menu'
import { toErrorMessage } from '../../../../../helpers/errors'
import { Inline } from '../../../../../components/inline'
import { RecipeRating } from '../../../../../components/recipe-rating'
import { RecipeSource } from '../../../../../components/recipe-source'
import {
  PageActions,
  PageBackLink,
  PageDeleteButton,
  PageEditLink,
} from '../../../../../components/page-actions'
import { Switch } from '../../../../../components/switch'
import { Button } from '../../../../../components/button'
import { Container } from '../../../../../components/container'
import { PageBody } from '../../../../../components/page-body'
import { PageHeader } from '../../../../../components/page-header'
import { PageHeading } from '../../../../../components/page-heading'
import { Stack } from '../../../../../components/stack'
import { RecipeDetailPending } from '../../../../../components/recipe-detail-pending'
import { toLegibleDate } from '../../../../../helpers/date'
import { useWakeLock } from '../../../../../hooks/use-wake-lock'
import { FormLabel } from '../../../../../components/form-label'
import { DietaryPreferenceTag } from '../../../../../components/dietary-preference-tag'
import { findDietaryPrefLabel } from '../../../../../helpers/dietary-preferences'
import { categoryBySlugQueryOptions } from '../../../../../queries/categories'
import { subcategoryBySlugQueryOptions } from '../../../../../queries/subcategories'
import { dietaryPreferencesQueryOptions } from '../../../../../queries/dietary-preferences'
import { recipeBySlugQueryOptions } from '../../../../../queries/recipes'
import { loadQuery } from '../../../../../queries/query-client'

const md = markdownit({
  breaks: true,
})

const SearchSchema = z.object({
  from: z.string().default('category'),
  /** The search to go back to, when `from` is "search" */
  s: z.string().optional(),
})

export const Route = createFileRoute('/recipes/$category/$subcategory/$recipe/view')({
  component: RouteComponent,
  pendingComponent: RecipeDetailPending,
  validateSearch: SearchSchema,
  loader: async ({ context, params }) => {
    const { subcategory: subcategorySlug, category: categorySlug, recipe: recipeSlug } = params
    const category = await loadQuery(context.queryClient, categoryBySlugQueryOptions(categorySlug))
    const subcategory = await loadQuery(
      context.queryClient,
      subcategoryBySlugQueryOptions(subcategorySlug),
    )
    const [recipe, dietaryPreferences] = await Promise.all([
      loadQuery(
        context.queryClient,
        recipeBySlugQueryOptions({
          slug: recipeSlug,
          categoryId: category.id,
          subcategoryId: subcategory.id,
        }),
      ),
      loadQuery(context.queryClient, dietaryPreferencesQueryOptions),
    ])

    return {
      category,
      subcategory,
      recipe,
      dietaryPreferences,
    }
  },
  head: ({ loaderData }) => {
    return {
      meta: [
        {
          title: title([
            loaderData?.recipe?.title,
            loaderData?.subcategory?.title,
            loaderData?.category?.title,
          ]),
        },
      ],
    }
  },
})

function RouteComponent() {
  const {
    subcategory: subcategorySlug,
    category: categorySlug,
    recipe: recipeSlug,
  } = Route.useParams()
  const { data: category } = useSuspenseQuery(categoryBySlugQueryOptions(categorySlug))
  const { data: subcategory } = useSuspenseQuery(subcategoryBySlugQueryOptions(subcategorySlug))
  const { data: recipe } = useSuspenseQuery(
    recipeBySlugQueryOptions({
      slug: recipeSlug,
      categoryId: category.id,
      subcategoryId: subcategory.id,
    }),
  )
  const { data: dietaryPreferences } = useSuspenseQuery(dietaryPreferencesQueryOptions)
  const { from, s: searchStr } = Route.useSearch()
  const { session } = Route.useRouteContext()
  const [delStatus, setDelStatus] = useState<'pending' | 'idle'>('idle')
  const [cookingMode, setCookingMode] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const ingredients = md.render(recipe.ingredients_md)
  const directions = md.render(recipe.directions_md)
  const markdown = recipeToMarkdown({
    recipe,
    categoryTitle: category.title,
    subcategoryTitle: subcategory.title,
    dietaryPreferenceLabels: recipe.dietary_pref.map((slug) =>
      findDietaryPrefLabel(dietaryPreferences, slug),
    ),
  })

  /** Handles recipe deletion */
  const handleDelete = async (recipeId: number, recipeTitle: string) => {
    try {
      setDelStatus('pending')

      await deleteRecipe(recipeId)

      setDelStatus('idle')

      toast.success(`Successfully deleted "${recipeTitle}"`)

      queryClient.removeQueries({
        queryKey: [
          'recipes',
          'slug',
          {
            categoryId: category.id,
            subcategoryId: subcategory.id,
            slug: recipeSlug,
          },
        ],
      })
      await queryClient.invalidateQueries({ queryKey: ['recipes'], refetchType: 'all' })

      await navigate({
        to: '/recipes/$category/$subcategory',
        params: {
          category: categorySlug,
          subcategory: subcategorySlug,
        },
      })
    } catch (err) {
      setDelStatus('idle')

      toast.error(toErrorMessage(err, 'Could not delete the recipe. Try again.'))

      console.error(err)
    }
  }

  useWakeLock(cookingMode)

  return (
    <div>
      <PageHeader>
        <PageHeading>{recipe.title}</PageHeading>

        <PageActions className="print:hidden">
          {from === 'favorites' ? (
            <PageBackLink to="/recipes/favorites">Back to favorites</PageBackLink>
          ) : from === 'search' ? (
            <PageBackLink to="/recipes/list" search={{ s: searchStr }}>
              Back to search results
            </PageBackLink>
          ) : (
            <PageBackLink
              to="/recipes/$category/$subcategory"
              params={{
                category: categorySlug,
                subcategory: subcategorySlug,
              }}
            >
              Back to {subcategory.title}
            </PageBackLink>
          )}

          {DEVICE_CAN_SLEEP ? (
            <Inline spacing="sm" className="md:ml-auto">
              <div>
                <FormLabel htmlFor="prevent-sleep-toggle">Cooking mode</FormLabel>
                <div id="prevent-sleep-hint" className="text-xs text-slate-600 dark:text-zinc-400">
                  Keeps the screen on
                </div>
              </div>
              <Switch
                id="prevent-sleep-toggle"
                aria-describedby="prevent-sleep-hint"
                checked={cookingMode}
                onCheckedChange={setCookingMode}
              />
            </Inline>
          ) : null}

          <Inline spacing="sm">
            <RecipeExportMenu markdown={markdown} filename={`${recipe.slug}.md`} />

            {session ? (
              <>
                <PageEditLink
                  to="/recipes/$category/$subcategory/$recipe/edit"
                  params={{
                    category: categorySlug,
                    subcategory: subcategorySlug,
                    recipe: recipe.slug,
                  }}
                >
                  Edit
                </PageEditLink>

                <Drawer.Root>
                  <Drawer.Trigger asChild>
                    <PageDeleteButton>Delete</PageDeleteButton>
                  </Drawer.Trigger>

                  <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-lg" />
                    <Drawer.Content className="bg-gray-100 dark:bg-zinc-900 fixed bottom-0 left-0 right-0 outline-none">
                      <div className="h-[85vh] md:h-[50vh] py-8 bg-white dark:bg-zinc-800">
                        <Container>
                          <Stack>
                            <Drawer.Title asChild>
                              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-xl">
                                Confirm deletion
                              </h3>
                            </Drawer.Title>

                            <p className="text-slate-600 dark:text-zinc-400">
                              Are you sure you want to delete{' '}
                              <span className="font-semibold">{recipe.title}</span>? This cannot be
                              undone.
                            </p>

                            <Inline spacing="sm">
                              <Button
                                variant="destructive"
                                onClick={() => handleDelete(recipe.id, recipe.title)}
                                loading={delStatus === 'pending'}
                              >
                                Delete
                              </Button>

                              <Drawer.Close asChild>
                                <Button variant="secondary" disabled={delStatus === 'pending'}>
                                  Cancel
                                </Button>
                              </Drawer.Close>
                            </Inline>
                          </Stack>
                        </Container>
                      </div>
                    </Drawer.Content>
                  </Drawer.Portal>
                </Drawer.Root>
              </>
            ) : null}
          </Inline>
        </PageActions>
      </PageHeader>

      <PageBody>
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-4">
          <div>
            <Stack>
              <Stack spacing="xs">
                <h2 className="text-lg md:text-2xl font-bold text-slate-700 dark:text-zinc-200">
                  Ingredients
                </h2>

                <div
                  className="prose dark:prose-invert text-slate-600 dark:text-zinc-400"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ingredients) }}
                />
              </Stack>

              <Stack spacing="xs">
                <h2 className="text-lg md:text-2xl font-bold text-slate-700 dark:text-zinc-200">
                  Directions
                </h2>

                <div
                  className="prose dark:prose-invert text-slate-600 dark:text-zinc-400"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(directions) }}
                />
              </Stack>
            </Stack>
          </div>

          <div>
            <div className="rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 p-4">
              <Stack spacing="sm">
                <Stack spacing="xs">
                  <div className="text-md font-semibold text-slate-900 dark:text-zinc-100">
                    Source
                  </div>
                  <div className="text-slate-600 dark:text-zinc-400">
                    <RecipeSource source={recipe.source} />
                  </div>
                </Stack>

                <Stack spacing="xs">
                  <div className="text-md font-semibold text-slate-900 dark:text-zinc-100">
                    Rating
                  </div>
                  <div className="text-slate-600 dark:text-zinc-400">
                    <RecipeRating rating={recipe.rating} />
                  </div>
                </Stack>

                <Stack spacing="xs">
                  <div className="text-md font-semibold text-slate-900 dark:text-zinc-100">
                    Created at
                  </div>
                  <div className="text-slate-600 dark:text-zinc-400">
                    {toLegibleDate(recipe.created_at)}
                  </div>
                </Stack>

                {recipe.dietary_pref.length > 0 ? (
                  <Stack spacing="xs">
                    <div className="text-md font-semibold text-slate-900 dark:text-zinc-100">
                      Dietary preferences
                    </div>
                    <Inline spacing="xs">
                      {recipe.dietary_pref.map((slug) => (
                        <DietaryPreferenceTag
                          key={slug}
                          label={findDietaryPrefLabel(dietaryPreferences, slug)}
                        />
                      ))}
                    </Inline>
                  </Stack>
                ) : null}
              </Stack>
            </div>
          </div>
        </div>
      </PageBody>
    </div>
  )
}
