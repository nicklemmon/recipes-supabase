import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { routeTree } from './route-tree.gen'
import { ErrorBoundary } from './components/error-boundary'
import { ThemeProvider } from './hooks/use-theme'
import { applyStoredTheme } from './helpers/theme'
import { createAppQueryClient } from './queries/query-client'
import { routerDefaults } from './helpers/router-defaults'
import { registerWebMcpTools } from './helpers/webmcp'

applyStoredTheme()

const queryClient = createAppQueryClient()

const router = createRouter({
  routeTree,
  ...routerDefaults,
  context: {
    queryClient,
  },
  defaultPreloadStaleTime: 0,
  Wrap: ({ children }) => (
    <QueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV ? <ReactQueryDevtools buttonPosition="bottom-left" /> : null}
    </QueryClientProvider>
  ),
})

// Lets AI agents in the browser find, read and open recipes. Registered here, outside React,
// because the tools last as long as the page does. Does nothing in browsers without WebMCP.
registerWebMcpTools({
  queryClient,
  openRecipe: (params) =>
    router.navigate({ to: '/recipes/$category/$subcategory/$recipe/view', params }),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

/** Starts the mock API when the app runs in mock mode (`npm run start:mock`). */
async function enableMocking() {
  // Read the variable directly, not through env.apiMocking: Vite replaces this exact expression
  // with a constant, so production builds drop the mock code. src/constants/env.ts still checks it.
  if (import.meta.env.VITE_API_MOCKING !== 'true') return

  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
}

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  enableMocking()
    // Render anyway, so a mock start-up problem shows the app and an error instead of a blank page
    .catch((error: unknown) => console.error('Mock API failed to start', error))
    .then(() => {
      const root = ReactDOM.createRoot(rootElement)

      root.render(
        <ErrorBoundary>
          <ThemeProvider>
            <RouterProvider router={router} />
          </ThemeProvider>
        </ErrorBoundary>,
      )
    })
}
