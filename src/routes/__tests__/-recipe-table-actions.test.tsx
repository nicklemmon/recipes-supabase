import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { seedAuthenticatedSession } from '../../test-helpers/auth'

describe('Recipe table actions', () => {
  it('only offers to view recipes when signed out', async () => {
    await renderRoute('/recipes/desserts/cookies')

    expect(
      await screen.findByRole('link', { name: 'View Chocolate Chip Cookies' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View Sugar Cookies' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Edit / })).not.toBeInTheDocument()
  })

  it('opens the edit page for a recipe when signed in', async () => {
    seedAuthenticatedSession()
    const user = userEvent.setup()
    const { router } = await renderRoute('/recipes/desserts/cookies')

    await user.click(await screen.findByRole('link', { name: 'Edit Sugar Cookies' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/recipes/desserts/cookies/sugar-cookies/edit')
    })
    expect(
      await screen.findByRole('heading', { name: 'Editing Sugar Cookies' }),
    ).toBeInTheDocument()
  })

  it('sends people back to favorites after viewing a favorite', async () => {
    await renderRoute('/recipes/favorites')

    expect(
      await screen.findByRole('link', { name: 'View Chocolate Chip Cookies' }),
    ).toHaveAttribute(
      'href',
      '/recipes/desserts/cookies/chocolate-chip-cookies/view?from=favorites',
    )
  })

  it('offers edit links in search results when signed in', async () => {
    seedAuthenticatedSession()
    await renderRoute('/recipes/list?s=chip')

    expect(
      await screen.findByRole('link', { name: 'Edit Chocolate Chip Cookies' }),
    ).toHaveAttribute('href', '/recipes/desserts/cookies/chocolate-chip-cookies/edit')
  })
})
