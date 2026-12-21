import { ErrorPage } from '../components/error-page'
import { NotFoundPage } from '../components/not-found-page'

/**
 * Router options shared by the app and the route tests. Set on the router, not the root route, so
 * a page that fails is replaced inside the layout and the header stays usable.
 */
export const routerDefaults = {
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
}
