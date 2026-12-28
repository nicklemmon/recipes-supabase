import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { server } from '../../test-helpers/msw/server'
import { env } from '../../constants/env'

const supabaseUrl = env.supabaseUrl

describe('Log in route', () => {
  it('shows the error and lets the person try again when sign-in fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    server.use(
      http.post(`${supabaseUrl}/auth/v1/token`, () =>
        HttpResponse.json(
          { code: 'invalid_credentials', message: 'Invalid login credentials' },
          { status: 400 },
        ),
      ),
    )

    await renderRoute('/login')
    const user = userEvent.setup()

    await user.type(await screen.findByLabelText('Email'), 'cook@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText(/email or password is not right/)).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled())
  })

  it('shows it is busy and ignores repeat clicks while signing in', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    let tokenRequests = 0
    let finishRequest!: () => void
    const requestHeld = new Promise<void>((resolve) => {
      finishRequest = resolve
    })
    server.use(
      http.post(`${supabaseUrl}/auth/v1/token`, async () => {
        tokenRequests += 1
        await requestHeld
        return HttpResponse.json(
          { code: 'invalid_credentials', message: 'Invalid login credentials' },
          { status: 400 },
        )
      }),
    )

    await renderRoute('/login')
    const user = userEvent.setup()

    await user.type(await screen.findByLabelText('Email'), 'cook@example.com')
    await user.type(screen.getByLabelText('Password'), 'a-password')
    const button = screen.getByRole('button', { name: 'Log in' })
    await user.click(button)

    await waitFor(() => expect(button).toHaveAttribute('aria-busy', 'true'))
    await user.click(button)
    expect(tokenRequests).toBe(1)

    finishRequest()
    await waitFor(() => expect(button).not.toHaveAttribute('aria-busy'))
  })

  it('shows the signed-in header after signing in', async () => {
    const now = Math.floor(Date.now() / 1000)
    server.use(
      http.post(`${supabaseUrl}/auth/v1/token`, () =>
        HttpResponse.json({
          access_token: 'test-access-token',
          refresh_token: 'test-refresh-token',
          token_type: 'bearer',
          expires_in: 3600,
          expires_at: now + 3600,
          user: {
            id: '00000000-0000-4000-8000-000000000001',
            aud: 'authenticated',
            role: 'authenticated',
            email: 'cook@example.com',
            app_metadata: {},
            user_metadata: {},
            created_at: '2026-01-01T00:00:00.000Z',
          },
        }),
      ),
    )

    await renderRoute('/login')
    const user = userEvent.setup()

    await user.type(await screen.findByLabelText('Email'), 'cook@example.com')
    await user.type(screen.getByLabelText('Password'), 'a-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('link', { name: 'Log out' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Add recipe' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
  })
})
