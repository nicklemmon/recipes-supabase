import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/recipes/_private')({
  preload: false,
  beforeLoad: ({ context, location }) => {
    const { session } = context

    if (!session) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
        },
      })
    }

    return {
      session,
    }
  },
  component: PrivateLayout,
})

function PrivateLayout() {
  return <Outlet />
}
