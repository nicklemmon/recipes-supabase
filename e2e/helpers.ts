import type { Page } from '@playwright/test'

const MOCK_PROJECT_REF = 'mock'

/** Signs in before the page loads by storing a session the way supabase-js does. */
export async function signIn(page: Page, email = 'cook@example.com') {
  await page.addInitScript(
    ({ key, email }) => {
      const now = Math.floor(Date.now() / 1000)
      localStorage.setItem(
        key,
        JSON.stringify({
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
        }),
      )
    },
    { key: `sb-${MOCK_PROJECT_REF}-auth-token`, email },
  )
}
