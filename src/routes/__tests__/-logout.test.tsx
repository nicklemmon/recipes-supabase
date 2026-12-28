import { screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { seedAuthenticatedSession } from '../../test-helpers/auth'
import { server } from '../../test-helpers/msw/server'

const supabaseUrl = import.meta.env.VITE_SUPABASE_PROJECT_URL as string

describe('Log out route', () => {
  beforeEach(() => {
    seedAuthenticatedSession()
    server.use(
      http.post(`${supabaseUrl}/auth/v1/logout`, () => new HttpResponse(null, { status: 204 })),
    )
  })

  it('shows the signed-out header after logging out', async () => {
    await renderRoute('/')
    const user = userEvent.setup()

    await user.click(await screen.findByRole('link', { name: 'Log out' }))

    expect(await screen.findByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add recipe' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument()
  })
})
