import { useLoaderData } from '@tanstack/react-router'

/** Returns true when the root route loaded a signed-in Supabase session. */
export function useIsAuthenticated() {
  const { session } = useLoaderData({ from: '__root__' })

  return Boolean(session.data.session)
}
