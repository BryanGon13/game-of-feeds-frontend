import { Outlet } from 'react-router'

/** The simpler frame for sign in and sign up: no sidebar or tab bar */
export function AuthLayout() {
  return (
    <main id="main" className="min-h-dvh p-4 lg:p-6">
      <Outlet />
    </main>
  )
}
