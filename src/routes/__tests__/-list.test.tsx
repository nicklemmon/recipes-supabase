import { screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { server } from '../../test-helpers/msw/server'
import { RECIPES } from '../../test-helpers/msw/fixtures'
import { env } from '../../constants/env'

const supabaseUrl = env.supabaseUrl

describe('Recipe search results', () => {
  it('uses the singular when one recipe matches', async () => {
    await renderRoute('/recipes/list?s=chip')

    expect(await screen.findByText(/1 recipe found\./)).toBeInTheDocument()
  })

  it('only counts recipes it can link to', async () => {
    server.use(
      http.get(`${supabaseUrl}/rest/v1/recipes`, () =>
        HttpResponse.json([
          RECIPES[0],
          // A recipe whose category no longer exists cannot be linked to, so it is not shown
          { ...RECIPES[1], category_id: 999 },
        ]),
      ),
    )

    await renderRoute('/recipes/list?s=cookies')

    expect(await screen.findByRole('link', { name: 'Chocolate Chip Cookies' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sugar Cookies' })).not.toBeInTheDocument()
    expect(screen.getByText(/1 recipe found\./)).toBeInTheDocument()
  })

  it('lists recipes alphabetically by title, ignoring case', async () => {
    server.use(
      http.get(`${supabaseUrl}/rest/v1/recipes`, () =>
        HttpResponse.json([
          { ...RECIPES[1], title: 'sugar Cookies' },
          { ...RECIPES[2], title: 'Spaghetti' },
          { ...RECIPES[0], title: 'chocolate Chip Cookies' },
          { ...RECIPES[0], id: 99, slug: 'apple-pie', title: 'Apple Pie' },
        ]),
      ),
    )

    await renderRoute('/recipes/list')

    await screen.findByRole('link', { name: 'Apple Pie' })
    const titles = within(screen.getByRole('table'))
      .getAllByRole('link')
      .map((link) => link.textContent)

    expect(titles).toEqual(['Apple Pie', 'chocolate Chip Cookies', 'Spaghetti', 'sugar Cookies'])
  })

  it('finds recipes by ingredient, matching every word', async () => {
    await renderRoute('/recipes/list?s=flour chocolate')

    expect(await screen.findByRole('link', { name: 'Chocolate Chip Cookies' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sugar Cookies' })).not.toBeInTheDocument()
  })

  it('ignores characters that have a special meaning in a filter', async () => {
    await renderRoute(`/recipes/list?s=${encodeURIComponent('"chip", (50%)')}`)

    expect(await screen.findByText(/no recipes found/)).toBeInTheDocument()
  })

  it('finds nothing when the search has only symbols', async () => {
    await renderRoute(`/recipes/list?s=${encodeURIComponent('***')}`)

    expect(await screen.findByText(/no recipes found/)).toBeInTheDocument()
  })

  it('searches again from the results page', async () => {
    const user = userEvent.setup()
    await renderRoute('/recipes/list?s=zzz')

    const input = await screen.findByRole('searchbox', { name: 'Search by title or ingredient' })
    expect(input).toHaveValue('zzz')
    await user.clear(input)
    await user.type(input, 'spaghetti{Enter}')

    expect(await screen.findByRole('link', { name: 'Spaghetti' })).toBeInTheDocument()
  })

  it('goes back to the same results from a recipe', async () => {
    const user = userEvent.setup()
    await renderRoute('/recipes/list?s=chip')

    await user.click(await screen.findByRole('link', { name: 'Chocolate Chip Cookies' }))
    await user.click(await screen.findByRole('link', { name: 'Back to search results' }))

    expect(await screen.findByText(/1 recipe found\./)).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toHaveValue('chip')
  })
})
