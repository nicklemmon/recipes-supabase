import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test-helpers/render-route'
import { seedAuthenticatedSession } from '../../test-helpers/auth'
import { server } from '../../test-helpers/msw/server'
import { supabase } from '../../constants/supabase'

const supabaseUrl = import.meta.env.VITE_SUPABASE_PROJECT_URL as string

/** The user seedAuthenticatedSession signs in */
const SEEDED_USER_ID = '00000000-0000-4000-8000-000000000001'

/** Makes the next password sign-in return a session for the given user */
function mockSignInAs(userId: string) {
  const now = Math.floor(Date.now() / 1000)

  server.use(
    http.post(`${supabaseUrl}/auth/v1/token`, () =>
      HttpResponse.json({
        access_token: 'test-access-token-2',
        refresh_token: 'test-refresh-token-2',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: now + 3600,
        user: {
          id: userId,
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
}

// Supabase sends SIGNED_IN again for the same user, for example when a signed-in person comes
// back to the tab. The root route should only reload its data when the user actually changes.
describe('Refreshing the root route on auth changes', () => {
  beforeEach(async () => {
    seedAuthenticatedSession()
    await renderRoute('/')
    await screen.findByRole('link', { name: 'Log out' })
  })

  it('does not reload the root route when the same user signs in again', async () => {
    const getSession = vi.spyOn(supabase.auth, 'getSession')
    mockSignInAs(SEEDED_USER_ID)

    await supabase.auth.signInWithPassword({ email: 'cook@example.com', password: 'a-password' })
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(getSession).not.toHaveBeenCalled()
  })

  it('reloads the root route when a different user signs in', async () => {
    const getSession = vi.spyOn(supabase.auth, 'getSession')
    mockSignInAs('00000000-0000-4000-8000-000000000002')

    await supabase.auth.signInWithPassword({ email: 'cook@example.com', password: 'a-password' })

    await waitFor(() => expect(getSession).toHaveBeenCalled())
  })
})
