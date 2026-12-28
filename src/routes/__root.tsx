import { HeadContent, Link, Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import type { RouterContext } from '../queries/router-context'
import { useScrollAndFocusOnNavigate } from '../hooks/use-scroll-and-focus-on-navigate'
import { Citrus, LogIn, LogOut, Plus, User } from 'lucide-react'
import { Toaster } from 'sonner'
import { Tooltip } from '@base-ui/react/tooltip'
import { NAV_ICON_SIZE, NavButton } from '../components/nav-actions'
import { NavThemeMenu } from '../components/nav-theme-menu'
import { Container } from '../components/container'
import { Inline } from '../components/inline'
import { NavSearch } from '../components/nav-search'
import { getSession } from '../api/auth'
import { SrOnly } from '../components/sr-only'
import { NavTooltip, NavTooltipBody, NavTooltipTrigger } from '../components/nav-tooltip'
import { title } from '../helpers/dom'
import '../styles.css'

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      {
        title: title(),
      },
    ],
  }),
  component: RootComponent,
  // beforeLoad runs on every navigation, unlike a loader, whose result the router keeps between
  // navigations. So the header and the route guards below always see the current session.
  beforeLoad: async () => {
    const { session } = await getSession()

    return { session }
  },
})

type NavActionsProps = {
  authed?: boolean
}

function NavActions({ authed = true }: NavActionsProps) {
  if (authed) {
    return (
      <Tooltip.Provider>
        <NavTooltip>
          <NavTooltipTrigger
            as={
              <NavButton asChild>
                <Link to="/recipes/add">
                  <Plus size={NAV_ICON_SIZE} />
                  <SrOnly>Add recipe</SrOnly>
                </Link>
              </NavButton>
            }
          />
          <NavTooltipBody>Add recipe</NavTooltipBody>
        </NavTooltip>

        <NavTooltip>
          <NavTooltipTrigger
            as={
              <NavButton asChild>
                <Link to="/profile">
                  <User size={NAV_ICON_SIZE} />
                  <SrOnly>Profile</SrOnly>
                </Link>
              </NavButton>
            }
          />
          <NavTooltipBody>Profile</NavTooltipBody>
        </NavTooltip>

        <NavSearch />

        {/* Hidden on phones to keep the header on one line. The Profile page has it too. */}
        <div className="hidden sm:block">
          <NavThemeMenu />
        </div>

        <NavTooltip>
          <NavTooltipTrigger
            as={
              <NavButton asChild>
                <Link to="/logout" preload={false}>
                  <LogOut size={NAV_ICON_SIZE} />
                  <SrOnly>Log out</SrOnly>
                </Link>
              </NavButton>
            }
          />
          <NavTooltipBody>Log out</NavTooltipBody>
        </NavTooltip>
      </Tooltip.Provider>
    )
  }

  return (
    <Tooltip.Provider>
      <NavButton asChild>
        <Link to="/login">
          <LogIn size={NAV_ICON_SIZE} />
          <SrOnly>Log in</SrOnly>
        </Link>
      </NavButton>

      <NavSearch />

      <NavThemeMenu />
    </Tooltip.Provider>
  )
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="print:hidden py-2 flex gap-2 bg-linear-180 to-indigo-50 from-indigo-50 dark:from-zinc-900 dark:to-zinc-900 text-slate-300 dark:text-zinc-300 text-sm">
        <Container>
          <div className="flex justify-between items-center gap-2 sm:gap-4">
            <Link to="/" className="font-semibold text-indigo-700 dark:text-indigo-50">
              <Inline spacing="xs" className="flex-nowrap">
                Lemfamy Recipes {/* Hidden on the narrowest phones so the name fits on one line */}
                <Citrus
                  size={NAV_ICON_SIZE}
                  className="max-[374px]:hidden text-yellow-600 dark:text-yellow-400"
                />
              </Inline>
            </Link>

            <Inline spacing="xs" className="flex-nowrap shrink-0 sm:gap-2">
              {children}
            </Inline>
          </div>
        </Container>
      </header>

      <main tabIndex={-1} className="outline-none">
        <Outlet />
      </main>

      <footer className="print:hidden">
        <Container></Container>
      </footer>
    </>
  )
}

function RootComponent() {
  const { session } = Route.useRouteContext()
  const authed = Boolean(session)

  useScrollAndFocusOnNavigate()

  return (
    <>
      <HeadContent />

      <AppLayout>
        <NavActions authed={authed} />
      </AppLayout>

      <Toaster richColors />
    </>
  )
}
