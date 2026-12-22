import { act, render, type RenderResult } from '@testing-library/react'
import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
  type AnyRouter,
} from '@tanstack/react-router'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { routeTree } from '../route-tree.gen'
import { ThemeProvider } from '../hooks/use-theme'
import { routerDefaults } from '../helpers/router-defaults'
import { createAppQueryClient } from '../queries/query-client'

type RenderRouteResult = RenderResult & { router: AnyRouter; queryClient: QueryClient }
type RenderRouteOptions = { waitForLoad?: boolean }

/**
 * Mounts the real app route tree at a memory-history path so loaders and
 * navigation run against MSW the same way they do in the browser.
 */
export async function renderRoute(
  path: string,
  { waitForLoad = true }: RenderRouteOptions = {},
): Promise<RenderRouteResult> {
  const queryClient = createAppQueryClient()
  const history = createMemoryHistory({ initialEntries: [path] })
  const router = createRouter({
    routeTree,
    ...routerDefaults,
    history,
    defaultPendingMs: 0,
    defaultPreloadStaleTime: 0,
    context: {
      queryClient,
    },
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  })

  let result!: RenderResult

  await act(async () => {
    result = render(
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>,
    )
    if (waitForLoad) await router.load()
  })

  return { ...result, router, queryClient }
}
