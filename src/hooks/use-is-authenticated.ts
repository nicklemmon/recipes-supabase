import { useRouteContext } from '@tanstack/react-router'

/** Returns true when the visitor is signed in */
export function useIsAuthenticated() {
  const { session } = useRouteContext({ from: '__root__' })

  return Boolean(session)
}
