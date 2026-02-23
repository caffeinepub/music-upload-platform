import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import BrowseMusicPage from './pages/BrowseMusicPage';
import CreateArtistPage from './pages/CreateArtistPage';
import UploadMusicPage from './pages/UploadMusicPage';
import ManageUploadsPage from './pages/ManageUploadsPage';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: BrowseMusicPage,
});

const createArtistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/create-artist',
  component: CreateArtistPage,
});

const uploadMusicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/upload',
  component: UploadMusicPage,
});

const manageUploadsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/manage',
  component: ManageUploadsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  createArtistRoute,
  uploadMusicRoute,
  manageUploadsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
