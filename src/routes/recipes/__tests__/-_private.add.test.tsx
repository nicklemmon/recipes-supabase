import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { renderRoute } from '../../../test-helpers/render-route'
import { seedAuthenticatedSession } from '../../../test-helpers/auth'
import { server } from '../../../test-helpers/msw/server'
import { RECIPES } from '../../../test-helpers/msw/fixtures'
import { env } from '../../../constants/env'

const supabaseUrl = env.supabaseUrl

async function fillOutForm() {
  const user = userEvent.setup()

  await user.type(screen.getByLabelText('Title'), 'Chocolate Chip Cookies')
  await user.selectOptions(screen.getByLabelText('Category'), '1')
  await user.selectOptions(screen.getByLabelText('Subcategory'), '10')
  await user.type(screen.getByLabelText('Ingredients'), 'Flour')
  await user.type(screen.getByLabelText('Directions'), 'Bake')
  await user.click(screen.getByRole('button', { name: 'Add recipe' }))
}

describe('Add recipe route', () => {
  beforeEach(() => {
    seedAuthenticatedSession()
  })

  it('redirects to the new recipe after it is added', async () => {
    const { router } = await renderRoute('/recipes/add')

    await screen.findByRole('heading', { name: 'Add recipe' })
    await fillOutForm()

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        '/recipes/desserts/cookies/chocolate-chip-cookies/view',
      )
    })
  })

  it('does not redirect when the added recipe cannot be matched to a category', async () => {
    server.use(
      http.post(`${supabaseUrl}/rest/v1/recipes`, async ({ request }) => {
        const body = (await request.json()) as (typeof RECIPES)[number] | (typeof RECIPES)[number][]
        const incoming = Array.isArray(body) ? body[0] : body
        return HttpResponse.json({
          ...incoming,
          id: 999,
          created_at: '2026-01-02T00:00:00Z',
          category_id: 999,
        })
      }),
    )

    const { router } = await renderRoute('/recipes/add')

    await screen.findByRole('heading', { name: 'Add recipe' })
    const pathBefore = router.state.location.pathname
    await fillOutForm()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Add recipe' })).not.toBeDisabled()
    })
    expect(router.state.location.pathname).toBe(pathBefore)
  })

  it('does not redirect when adding the recipe fails', async () => {
    server.use(
      http.post(`${supabaseUrl}/rest/v1/recipes`, () => {
        return HttpResponse.json({ message: 'Insert failed' }, { status: 500 })
      }),
    )

    const { router } = await renderRoute('/recipes/add')

    await screen.findByRole('heading', { name: 'Add recipe' })
    const pathBefore = router.state.location.pathname

    const ignoreRejection = () => {}
    process.on('unhandledRejection', ignoreRejection)

    await fillOutForm()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Add recipe' })).not.toBeDisabled()
    })
    expect(router.state.location.pathname).toBe(pathBefore)

    process.off('unhandledRejection', ignoreRejection)
  })

  it('asks for a subcategory again after the category changes', async () => {
    const user = userEvent.setup()
    await renderRoute('/recipes/add')

    await user.selectOptions(await screen.findByLabelText('Category'), '1')
    await user.selectOptions(screen.getByLabelText('Subcategory'), '10')
    await user.selectOptions(screen.getByLabelText('Category'), '2')

    expect(screen.getByLabelText('Subcategory')).toHaveDisplayValue('Select subcategory')
  })

  it('asks before leaving a partly filled form', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/recipes/add')

    await user.type(await screen.findByLabelText('Title'), 'Lemon Bars')
    await user.click(screen.getByRole('link', { name: 'Profile' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Leave without saving?')
    expect(router.state.location.pathname).toBe('/recipes/add')
  })

  it('explains a title that cannot be used, in plain words', async () => {
    const user = userEvent.setup()
    await renderRoute('/recipes/add')

    await user.type(await screen.findByLabelText('Title'), '!!!')
    await user.selectOptions(screen.getByLabelText('Category'), '1')
    await user.selectOptions(screen.getByLabelText('Subcategory'), '10')
    await user.type(screen.getByLabelText('Ingredients'), 'Flour')
    await user.type(screen.getByLabelText('Directions'), 'Bake')
    await user.click(screen.getByRole('button', { name: 'Add recipe' }))

    expect(await screen.findByText(/title needs at least one letter/)).toBeInTheDocument()
  })

  it('says to log in when the database blocks the new recipe', async () => {
    server.use(
      http.post(`${supabaseUrl}/rest/v1/recipes`, () =>
        HttpResponse.json(
          { code: '42501', message: 'new row violates row-level security policy' },
          { status: 401 },
        ),
      ),
    )
    await renderRoute('/recipes/add')

    await screen.findByRole('heading', { name: 'Add recipe' })
    await fillOutForm()

    expect(await screen.findByText(/was not added\. Log in and try again\./)).toBeInTheDocument()
  })

  it('labels the dietary preferences field', async () => {
    await renderRoute('/recipes/add')

    expect(await screen.findByRole('combobox', { name: 'Dietary preferences' })).toBeInTheDocument()
  })
})
