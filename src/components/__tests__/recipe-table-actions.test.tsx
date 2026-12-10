import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RecipeTableActions } from '../recipe-table-actions'
import { renderWithRouter } from '../../test-helpers/render-with-router'

const params = { category: 'desserts', subcategory: 'cookies', recipe: 'sugar-cookies' }

describe('RecipeTableActions', () => {
  it('links to the recipe page with a name that includes the recipe title', async () => {
    renderWithRouter(<RecipeTableActions recipeTitle="Sugar Cookies" params={params} />)

    expect(await screen.findByRole('link', { name: 'View Sugar Cookies' })).toHaveAttribute(
      'href',
      '/recipes/desserts/cookies/sugar-cookies/view',
    )
  })

  it('keeps the page the user came from in the view link', async () => {
    renderWithRouter(
      <RecipeTableActions recipeTitle="Sugar Cookies" params={params} from="favorites" />,
    )

    expect(await screen.findByRole('link', { name: 'View Sugar Cookies' })).toHaveAttribute(
      'href',
      '/recipes/desserts/cookies/sugar-cookies/view?from=favorites',
    )
  })

  it('leaves out the edit link when the user cannot edit', async () => {
    renderWithRouter(<RecipeTableActions recipeTitle="Sugar Cookies" params={params} />)

    await screen.findByRole('link', { name: 'View Sugar Cookies' })
    expect(screen.queryByRole('link', { name: /^Edit/ })).not.toBeInTheDocument()
  })

  it('links to the edit page when the user can edit', async () => {
    renderWithRouter(<RecipeTableActions recipeTitle="Sugar Cookies" params={params} canEdit />)

    expect(await screen.findByRole('link', { name: 'Edit Sugar Cookies' })).toHaveAttribute(
      'href',
      '/recipes/desserts/cookies/sugar-cookies/edit',
    )
  })
})
