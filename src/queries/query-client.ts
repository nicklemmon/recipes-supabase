import { notFound } from '@tanstack/react-router'
import {
  QueryClient,
  type DefaultError,
  type QueryKey,
  type QueryExecuteOptions,
} from '@tanstack/react-query'

/** Shared QueryClient defaults for the SPA cache. */
export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
    },
  })
}

/**
 * Whether Supabase found no row for a query that needs exactly one. It uses the same code when it
 * finds several rows, which is a data problem rather than a missing page, so check the details too.
 */
function isMissingRowError(error: unknown) {
  if (typeof error !== 'object' || error === null) return false

  const { code, details } = error as { code?: unknown; details?: unknown }

  return code === 'PGRST116' && /\b0 rows\b/.test(String(details))
}

/**
 * Loader-friendly read: return cached data when fresh, otherwise wait for a
 * refetch. Prefer this over ensureQueryData, which can return invalidated
 * cache immediately while only background-refetching.
 *
 * Shows the not-found page when the row it looks for does not exist.
 */
export async function loadQuery<
  TQueryFnData,
  TError = DefaultError,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(
  queryClient: QueryClient,
  options: QueryExecuteOptions<TQueryFnData, TError, TData, TQueryFnData, TQueryKey>,
) {
  try {
    return await queryClient.fetchQuery(options)
  } catch (error) {
    if (isMissingRowError(error)) throw notFound()

    throw error
  }
}
