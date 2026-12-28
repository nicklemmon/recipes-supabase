import { screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { env } from '../../constants/env'
import { renderRoute } from '../../test-helpers/render-route'
import { server } from '../../test-helpers/msw/server'

describe('Error pages', () => {
  it.each([
    ['a recipe that does not exist', '/recipes/desserts/cookies/nope/view'],
    ['a category that does not exist', '/recipes/nope'],
    ['an unknown URL', '/nope'],
  ])('shows the not-found page and keeps the header for %s', async (_name, path) => {
    await renderRoute(path)

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument()
  })

  it('loads the page after a failed request is tried again', async () => {
    const user = userEvent.setup()
    server.use(
      http.get(
        `${env.supabaseUrl}/rest/v1/categories`,
        () => HttpResponse.json({ message: 'Database is down' }, { status: 400 }),
        { once: true },
      ),
    )
    await renderRoute('/')

    await screen.findByRole('heading', { name: 'Something went wrong' })
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument()
    expect(screen.queryByText(/Database is down/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Desserts')).toBeInTheDocument()
  })
})
