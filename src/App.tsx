import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from '@/app/routes'
import { WakingBanner } from '@/components/ui/WakingBanner'

const router = createBrowserRouter(routes)

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <WakingBanner />
    </>
  )
}

export default App
