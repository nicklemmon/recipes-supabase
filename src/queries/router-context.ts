import type { QueryClient } from '@tanstack/react-query'

/** Router context shared with loaders (Query owns the cache). */
export type RouterContext = {
  queryClient: QueryClient
}
