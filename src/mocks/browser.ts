import { http, HttpResponse } from 'msw'
import { setupWorker } from 'msw/browser'
import { handlers } from '../test-helpers/msw/handlers'
import { mockSession } from './session'
import { env } from '../constants/env'

const supabaseUrl = env.supabaseUrl

/** The last email signed in with, so a token refresh keeps the same user */
let signedInEmail = 'cook@example.com'

/**
 * Mock Service Worker for running the app with no Supabase project (`npm run start:mock`).
 * It reuses the Vitest handlers and fixtures, and adds sign-in and sign-out so the whole app
 * can be clicked through in a browser and in Playwright. Any email and password are accepted.
 */
export const worker = setupWorker(
  http.post(`${supabaseUrl}/auth/v1/token`, async ({ request }) => {
    const grantType = new URL(request.url).searchParams.get('grant_type')

    if (grantType === 'password') {
      const body = (await request.json()) as { email?: string }
      signedInEmail = body.email ?? signedInEmail
    }

    return HttpResponse.json(mockSession(signedInEmail))
  }),
  http.post(`${supabaseUrl}/auth/v1/logout`, () => new HttpResponse(null, { status: 204 })),
  ...handlers,
)
