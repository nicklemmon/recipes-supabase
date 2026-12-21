import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { seedAuthenticatedSession } from '../../test-helpers/auth'

const RECIPE_PATH = '/recipes/desserts/cookies/chocolate-chip-cookies/view'

describe('Recipe actions', () => {
  it('hides Edit and Delete from signed-out visitors', async () => {
    await renderRoute(RECIPE_PATH)

    await screen.findByRole('heading', { name: 'Chocolate Chip Cookies' })
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
  })

  it('shows Edit and Delete to signed-in users', async () => {
    seedAuthenticatedSession()
    await renderRoute(RECIPE_PATH)

    expect(await screen.findByRole('link', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
  })
})
