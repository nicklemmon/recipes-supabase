/**
 * The localStorage key supabase-js uses for the session in mock mode. supabase-js builds it from
 * the project ref (the first part of the host) in VITE_SUPABASE_PROJECT_URL. .env.mock sets that
 * URL to https://mock.supabase.co, so the ref is "mock". Change both together.
 */
export const MOCK_AUTH_STORAGE_KEY = 'sb-mock-auth-token'

/** A signed-in Supabase session for mock mode and Playwright. */
export function mockSession(email: string) {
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
