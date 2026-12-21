import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { seedAuthenticatedSession } from '../../../test-helpers/auth'
import { renderRoute } from '../../../test-helpers/render-route'

describe('Edit recipe route', () => {
  beforeEach(() => {
    seedAuthenticatedSession()
  })

  it('shows the recipe at its new category and subcategory after moving it', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/recipes/desserts/cookies/chocolate-chip-cookies/edit')

    await screen.findByRole('heading', { name: 'Editing Chocolate Chip Cookies' })

    await user.selectOptions(screen.getByLabelText('Category'), '2')
    await user.selectOptions(screen.getByLabelText('Subcategory'), '20')
    await user.click(screen.getByRole('button', { name: 'Save recipe' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        '/recipes/dinner/pasta/chocolate-chip-cookies/view',
      )
    })

    expect(
      await screen.findByRole('heading', { name: 'Chocolate Chip Cookies' }),
    ).toBeInTheDocument()
  })

  it('asks for a subcategory again after the category changes', async () => {
    const user = userEvent.setup()
    await renderRoute('/recipes/desserts/cookies/chocolate-chip-cookies/edit')

    await screen.findByRole('heading', { name: 'Editing Chocolate Chip Cookies' })
    expect(screen.getByLabelText('Subcategory')).toHaveValue('10')

    await user.selectOptions(screen.getByLabelText('Category'), '2')

    expect(screen.getByLabelText('Subcategory')).toHaveDisplayValue('Select subcategory')
    expect(screen.getByLabelText('Subcategory')).toBeInvalid()
  })

  it('keeps unsaved changes when someone chooses to keep editing', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/recipes/desserts/cookies/chocolate-chip-cookies/edit')

    await user.type(await screen.findByLabelText('Title'), ' v2')
    await user.click(screen.getByRole('link', { name: 'Back to recipe' }))
    await user.click(await screen.findByRole('button', { name: 'Keep editing' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toMatch(/\/edit$/)
    expect(screen.getByLabelText('Title')).toHaveValue('Chocolate Chip Cookies v2')
  })

  it('leaves the form when someone chooses to discard their changes', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/recipes/desserts/cookies/chocolate-chip-cookies/edit')

    await user.type(await screen.findByLabelText('Title'), ' v2')
    await user.click(screen.getByRole('link', { name: 'Back to recipe' }))
    await user.click(await screen.findByRole('button', { name: 'Leave' }))

    await waitFor(() => expect(router.state.location.pathname).toMatch(/\/view$/))
  })

  it('does not ask before leaving when nothing changed', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/recipes/desserts/cookies/chocolate-chip-cookies/edit')

    await user.click(await screen.findByRole('link', { name: 'Back to recipe' }))

    await waitFor(() => expect(router.state.location.pathname).toMatch(/\/view$/))
  })

  it('can remove a rating', async () => {
    const user = userEvent.setup()
    await renderRoute('/recipes/desserts/cookies/chocolate-chip-cookies/edit')

    await user.selectOptions(await screen.findByLabelText('Rating'), 'No rating')
    await user.click(screen.getByRole('button', { name: 'Save recipe' }))

    await screen.findByRole('heading', { name: 'Chocolate Chip Cookies' })
    expect(await screen.findByText('No rating')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /out of 5 stars/ })).not.toBeInTheDocument()
  })
})
