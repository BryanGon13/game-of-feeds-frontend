import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { RedirectIfSignedIn, RequireAuth } from '@/app/guards'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { PageLoader } from '@/components/layout/PageLoader'
import ErrorPage from '@/pages/ErrorPage'
import NotFoundPage from '@/pages/NotFoundPage'

/**
 * Each page's code is downloaded only when someone visits it.
 * `page()` turns a page module into what React Router's `lazy` expects.
 */
function page(load: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await load()).default })
}

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    // Shown while the first page's code downloads
    HydrateFallback: PageLoader,
    children: [
      {
        element: <AppLayout />,
        children: [
          // Anyone can browse these
          { index: true, lazy: page(() => import('@/pages/FeedPage')) },
          { path: 'houses', lazy: page(() => import('@/pages/HousesPage')) },
          { path: 'posts/:postId', lazy: page(() => import('@/pages/PostDetailPage')) },
          { path: 'profiles/:profileId', lazy: page(() => import('@/pages/ProfilePage')) },
          // These need an account; signed-out visitors are sent to sign in
          {
            element: <RequireAuth />,
            children: [
              { path: 'following', lazy: page(() => import('@/pages/FollowingPage')) },
              { path: 'liked', lazy: page(() => import('@/pages/LikedPage')) },
              { path: 'posts/new', lazy: page(() => import('@/pages/PostCreatePage')) },
              { path: 'posts/:postId/edit', lazy: page(() => import('@/pages/PostEditPage')) },
              {
                path: 'profiles/:profileId/edit',
                lazy: page(() => import('@/pages/ProfileEditPage')),
              },
            ],
          },
          // Design-token reference page, only while developing
          ...(import.meta.env.DEV
            ? [
                { path: 'dev/foundations', lazy: page(() => import('@/pages/DevFoundationsPage')) },
                { path: 'dev/components', lazy: page(() => import('@/pages/DevComponentsPage')) },
              ]
            : []),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            // Already signed in? Skip these pages
            element: <RedirectIfSignedIn />,
            children: [
              { path: 'signin', lazy: page(() => import('@/pages/SignInPage')) },
              { path: 'signup', lazy: page(() => import('@/pages/SignUpPage')) },
            ],
          },
        ],
      },
    ],
  },
]
