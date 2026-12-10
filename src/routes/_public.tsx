import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_public')({
  component: PublicLayout,
  preload: false,
  beforeLoad: ({ context }) => {
    if (context.session) {
      throw redirect({
        to: '/',
      })
    }
  },
})

function PublicLayout() {
  return <Outlet />
}
