import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { seedAuthenticatedSession } from '../../test-helpers/auth'

const TABLE_PAGES = ['/recipes/desserts/cookies', '/recipes/favorites', '/recipes/list?s=chip']

describe('Edit links in recipe tables', () => {
  it.each(TABLE_PAGES)('are hidden on %s when signed out', async (path) => {
    await renderRoute(path)

    expect(await screen.findByRole('link', { name: 'Chocolate Chip Cookies' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Edit / })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).not.toBeInTheDocument()
  })

  it.each(TABLE_PAGES)('open the edit page from %s when signed in', async (path) => {
    seedAuthenticatedSession()
    const user = userEvent.setup()
    const { router } = await renderRoute(path)

    await user.click(await screen.findByRole('link', { name: 'Edit Chocolate Chip Cookies' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        '/recipes/desserts/cookies/chocolate-chip-cookies/edit',
      )
    })
  })
})
