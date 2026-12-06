import { http, HttpResponse } from 'msw'
import { setupWorker } from 'msw/browser'
import { handlers } from '../test-helpers/msw/handlers'

const supabaseUrl = import.meta.env.VITE_SUPABASE_PROJECT_URL as string

/** A signed-in session for the fake sign-in below. Any email and password are accepted. */
function mockSession(email: string) {
  const now = Math.floor(Date.now() / 1000)

  return {
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: now + 3600,
    user: {
      id: '00000000-0000-4000-8000-000000000001',
      aud: 'authenticated',
      role: 'authenticated',
      email,
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-01-01T00:00:00.000Z',
    },
  }
}

/**
 * Mock Service Worker for running the app with no Supabase project (`npm run start:mock`).
 * It reuses the Vitest handlers and fixtures, and adds sign-in and sign-out so the whole app
 * can be clicked through in a browser and in Playwright.
 */
export const worker = setupWorker(
  http.post(`${supabaseUrl}/auth/v1/token`, async ({ request }) => {
    const body = (await request.json()) as { email?: string }
    return HttpResponse.json(mockSession(body.email ?? 'cook@example.com'))
  }),
  http.post(`${supabaseUrl}/auth/v1/logout`, () => new HttpResponse(null, { status: 204 })),
  ...handlers,
)
