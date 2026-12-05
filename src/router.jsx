import { createBrowserRouter } from 'react-router'
import { RootLayout } from './components/layout/RootLayout'
import { RequireAdmin } from './components/layout/RequireAdmin'
import { NotFound, RouteError } from './components/layout/RouteStates'
import { LoadingState } from './components/ui/States'

// Each page is its own chunk: GSAP/Lenis load only with the homepage, admin code only for admins.
const page = (importer, name) => async () => ({ Component: (await importer())[name] })

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    errorElement: <RouteError />,
    hydrateFallbackElement: <LoadingState />,
    children: [
      { index: true, lazy: page(() => import('./pages/home/HomePage'), 'HomePage') },
      { path: 'invite', lazy: page(() => import('./pages/invite/EnterCodePage'), 'GuestEnterCodePage') },
      { path: 'invite/:token', lazy: page(() => import('./pages/invite/GuestInvitePage'), 'GuestInvitePage') },
      { path: 'godparent', lazy: page(() => import('./pages/godparent/EnterCodePage'), 'GodparentEnterCodePage') },
      {
        path: 'godparent/:token',
        lazy: page(() => import('./pages/godparent/GodparentInvitePage'), 'GodparentInvitePage'),
      },
      { path: 'photobooth', lazy: page(() => import('./pages/photobooth/PhotoboothPage'), 'PhotoboothPage') },
      { path: 'photobooth/gallery', lazy: page(() => import('./pages/photobooth/GalleryPage'), 'GalleryPage') },
      { path: 'gifts', lazy: page(() => import('./pages/gifts/GiftsPage'), 'GiftsPage') },
      { path: 'admin/login', lazy: page(() => import('./pages/admin/LoginPage'), 'LoginPage') },
      {
        path: 'admin',
        Component: RequireAdmin,
        children: [
          {
            lazy: page(() => import('./components/layout/AdminLayout'), 'AdminLayout'),
            children: [
              { index: true, lazy: page(() => import('./pages/admin/OverviewPage'), 'OverviewPage') },
              { path: 'guests', lazy: page(() => import('./pages/admin/GuestsPage'), 'GuestsPage') },
              { path: 'godparents', lazy: page(() => import('./pages/admin/GodparentsPage'), 'GodparentsPage') },
              { path: 'photos', lazy: page(() => import('./pages/admin/PhotosPage'), 'PhotosPage') },
              { path: 'gallery', lazy: page(() => import('./pages/admin/GalleryAdminPage'), 'GalleryAdminPage') },
              { path: 'gifts', lazy: page(() => import('./pages/admin/GiftsAdminPage'), 'GiftsAdminPage') },
              { path: 'payments', lazy: page(() => import('./pages/admin/PaymentsPage'), 'PaymentsPage') },
              { path: 'settings', lazy: page(() => import('./pages/admin/SettingsPage'), 'SettingsPage') },
            ],
          },
        ],
      },
      { path: '*', Component: NotFound },
    ],
  },
])
