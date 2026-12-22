import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useRef, useState } from 'react'
import { PageHeader } from '../../components/page-header'
import { PageHeading } from '../../components/page-heading'
import { PageBody } from '../../components/page-body'
import { title } from '../../helpers/dom'
import { toErrorMessage, UserFacingError } from '../../helpers/errors'
import { slugify } from '../../helpers/string'
import { NewRecipeSchema } from '../../types/recipes'
import { FormCombobox } from '../../components/form-combobox'
import { toDietaryPrefOptions } from '../../helpers/dietary-preferences'
import { toRecipeRouteParams } from '../../helpers/recipes'
import { Stack } from '../../components/stack'
import { FormControl } from '../../components/form-control'
import { FormLabel } from '../../components/form-label'
import { FormInput } from '../../components/form-input'
import { Button } from '../../components/button'
import { FormSelect } from '../../components/form-select'
import { FormTextarea } from '../../components/form-textarea'
import { addRecipe } from '../../api/recipes'
import { categoriesQueryOptions } from '../../queries/categories'
import { subcategoriesQueryOptions } from '../../queries/subcategories'
import { dietaryPreferencesQueryOptions } from '../../queries/dietary-preferences'
import { RecipeDetailPending } from '../../components/recipe-detail-pending'
import { loadQuery } from '../../queries/query-client'
import { useUnsavedChanges } from '../../hooks/use-unsaved-changes'
import { UnsavedChangesDialog } from '../../components/unsaved-changes-dialog'

export const Route = createFileRoute('/recipes/_private/add')({
  head: () => ({
    meta: [
      {
        title: title(['Add recipe', 'Recipes']),
      },
    ],
  }),
  component: RouteComponent,
  pendingComponent: RecipeDetailPending,
  loader: async ({ context }) => {
    const [categories, subcategories, dietaryPreferences] = await Promise.all([
      loadQuery(context.queryClient, categoriesQueryOptions),
      loadQuery(context.queryClient, subcategoriesQueryOptions()),
      loadQuery(context.queryClient, dietaryPreferencesQueryOptions),
    ])

    return { categories, subcategories, dietaryPreferences }
  },
})

function RouteComponent() {
  const [addReqStatus, setAddReqStatus] = useState<'loading' | 'idle'>('idle')
  const [selectedCategory, setSelectedCategory] = useState<number>()
  const [selectedDietaryPrefs, setSelectedDietaryPrefs] = useState<string[]>([])
  const { blocker, markChanged, markSaved } = useUnsavedChanges()
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions)
  const { data: subcategories } = useSuspenseQuery(subcategoriesQueryOptions())
  const { data: dietaryPreferences } = useSuspenseQuery(dietaryPreferencesQueryOptions)
  const subcategoriesByCategory = subcategories.filter((subcategory) => {
    // The category list is empty until a category is selected
    if (!selectedCategory) return false

    return subcategory.category_id === selectedCategory
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      const { title, source, category_id, rating, subcategory_id, ingredients_md, directions_md } =
        Object.fromEntries(data)

      const slug = slugify(String(title))

      if (!slug)
        throw new UserFacingError('The title needs at least one letter (A to Z) or number.')

      const newRecipe = NewRecipeSchema.parse({
        title,
        slug,
        source,
        category_id: Number(category_id),
        rating: rating ? Number(rating) : null,
        subcategory_id: Number(subcategory_id),
        ingredients_md,
        directions_md,
        dietary_pref: selectedDietaryPrefs,
      })

      setAddReqStatus('loading')

      const addedRecipe = await addRecipe(newRecipe)

      markSaved()

      setAddReqStatus('idle')

      // Clear the form
      formRef.current?.reset()
      setSelectedCategory(undefined)
      setSelectedDietaryPrefs([])

      // Toast it up
      toast.success(`Recipe "${title}" added`)

      await queryClient.invalidateQueries({ queryKey: ['recipes'], refetchType: 'all' })

      const routeParams = toRecipeRouteParams({
        recipe: addedRecipe,
        categories,
        subcategories,
      })

      // Navigate to the new recipe. Stay put if its URL cannot be built.
      if (routeParams) {
        router.navigate({
          to: '/recipes/$category/$subcategory/$recipe/view',
          params: routeParams,
        })
      }
    } catch (err) {
      toast.error(toErrorMessage(err, 'Could not add the recipe. Try again.'))
      setAddReqStatus('idle')

      console.error(err)
    }
  }

  return (
    <div>
      <PageHeader>
        <PageHeading>Add recipe</PageHeading>
      </PageHeader>

      <PageBody>
        <form onSubmit={handleSubmit} onChange={markChanged} ref={formRef}>
          <Stack>
            <div className="bg-slate-100 dark:bg-zinc-800 rounded-xl w-full p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Stack>
                <FormControl>
                  <FormLabel htmlFor="title-input">Title</FormLabel>
                  <FormInput id="title-input" name="title" required />
                </FormControl>

                <FormControl>
                  <FormLabel htmlFor="category-select">Category</FormLabel>
                  <FormSelect
                    id="category-select"
                    name="category_id"
                    defaultValue=""
                    onChange={(e) => {
                      const categoryId = Number((e.target as HTMLSelectElement).value)

                      if (!categoryId) return

                      setSelectedCategory(categoryId)
                    }}
                    required
                  >
                    <option disabled value="">
                      Select category
                    </option>

                    {categories.map((category) => {
                      return (
                        <option key={category.id} value={category.id}>
                          {category.emoji} {category.title}
                        </option>
                      )
                    })}
                  </FormSelect>
                </FormControl>

                <FormControl>
                  <FormLabel htmlFor="subcategory-select">Subcategory</FormLabel>
                  <FormSelect
                    // Start again when the category changes. Otherwise the browser picks the
                    // first subcategory in the new list without asking.
                    key={selectedCategory}
                    id="subcategory-select"
                    name="subcategory_id"
                    defaultValue=""
                    required
                    disabled={subcategoriesByCategory.length === 0}
                  >
                    <option disabled value="">
                      Select subcategory
                    </option>

                    {subcategoriesByCategory.map((subcategory) => {
                      return (
                        <option key={subcategory.id} value={subcategory.id}>
                          {subcategory.emoji} {subcategory.title}
                        </option>
                      )
                    })}
                  </FormSelect>
                </FormControl>
              </Stack>

              <Stack>
                <FormControl>
                  <FormLabel htmlFor="rating-select">Rating</FormLabel>
                  <FormSelect id="rating-select" name="rating" defaultValue="">
                    <option value="">No rating</option>
                    <option value="1">⭐</option>
                    <option value="2">⭐⭐</option>
                    <option value="3">⭐⭐⭐</option>
                    <option value="4">⭐⭐⭐⭐</option>
                    <option value="5">⭐⭐⭐⭐⭐</option>
                  </FormSelect>
                </FormControl>

                <FormControl>
                  <FormLabel htmlFor="source-input">Source</FormLabel>
                  <FormInput id="source-input" name="source" />
                </FormControl>

                <FormControl>
                  <FormLabel htmlFor="dietary-prefs-input">Dietary preferences</FormLabel>
                  <FormCombobox
                    id="dietary-prefs-input"
                    options={toDietaryPrefOptions(dietaryPreferences)}
                    value={selectedDietaryPrefs}
                    onValueChange={(prefs) => {
                      setSelectedDietaryPrefs(prefs)
                      markChanged()
                    }}
                    placeholder="Select preferences..."
                  />
                </FormControl>
              </Stack>
            </div>

            <FormControl>
              <FormLabel htmlFor="ingredients-textarea">Ingredients</FormLabel>
              <FormTextarea id="ingredients-textarea" name="ingredients_md" rows={8} required />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="directions-textarea">Directions</FormLabel>
              <FormTextarea id="directions-textarea" name="directions_md" rows={14} required />
            </FormControl>

            <Button type="submit" loading={addReqStatus === 'loading'}>
              Add recipe
            </Button>
          </Stack>
        </form>

        <UnsavedChangesDialog blocker={blocker} />
      </PageBody>
    </div>
  )
}
