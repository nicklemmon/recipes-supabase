import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js'

/** An error whose message is written for the people using the app, so it is safe to show them */
export class UserFacingError extends Error {
  name = 'UserFacingError'
}

/** What browsers say when a request never reaches the server */
const NETWORK_ERROR_PATTERN = /failed to fetch|load failed|networkerror/i

/**
 * Turns any thrown value into a message people can act on. Technical errors become `fallback`,
 * so log the original error as well.
 */
export function toErrorMessage(error: unknown, fallback: string) {
  if (error instanceof UserFacingError) return error.message

  if (isAuthApiError(error) && error.message === 'Invalid login credentials') {
    return 'That email or password is not right. Check both and try again.'
  }

  // Supabase wraps network errors in plain objects, so read the message rather than the type
  const message = (error as { message?: unknown } | null)?.message

  if (isAuthRetryableFetchError(error) || NETWORK_ERROR_PATTERN.test(String(message))) {
    return 'Could not reach the server. Check your connection and try again.'
  }

  return fallback
}
