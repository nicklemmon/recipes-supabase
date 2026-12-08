import type { Page } from '@playwright/test'
import { MOCK_AUTH_STORAGE_KEY, mockSession } from '../src/mocks/session'

/**
 * Signs in before the page loads by storing a session the way supabase-js does. Playwright runs
 * init scripts on every page load, so this seeds the session only once per tab. That way a test
 * can sign out and reload without being signed back in.
 */
export async function signIn(page: Page, email = 'cook@example.com') {
  await page.addInitScript(
    ({ key, session }) => {
      if (sessionStorage.getItem('e2e-session-seeded')) return

      sessionStorage.setItem('e2e-session-seeded', 'true')
      localStorage.setItem(key, JSON.stringify(session))
    },
    { key: MOCK_AUTH_STORAGE_KEY, session: mockSession(email) },
  )
}
