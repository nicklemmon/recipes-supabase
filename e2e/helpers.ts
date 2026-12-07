import type { Page } from '@playwright/test'
import { MOCK_AUTH_STORAGE_KEY, mockSession } from '../src/mocks/session'

/** Signs in before the page loads by storing a session the way supabase-js does. */
export async function signIn(page: Page, email = 'cook@example.com') {
  await page.addInitScript(
    ({ key, session }) => localStorage.setItem(key, JSON.stringify(session)),
    { key: MOCK_AUTH_STORAGE_KEY, session: mockSession(email) },
  )
}
