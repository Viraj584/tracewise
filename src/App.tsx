import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router'
import { Shell } from './app/Shell'
import HomePage from './features/board/HomePage'
import NotFound from './features/pages/NotFound'

const LanguagesPage = lazy(() => import('./features/pages/LanguagesPage'))
const LanguagePage = lazy(() => import('./features/pages/LanguagePage'))
const FunctionsAtlasPage = lazy(() => import('./features/functions/FunctionsAtlasPage'))
const TrackPage = lazy(() => import('./features/pages/TrackPage'))
const DistroPage = lazy(() => import('./features/pages/DistroPage'))
const RoadmapsPage = lazy(() => import('./features/pages/RoadmapsPage'))
const RoadmapPage = lazy(() => import('./features/pages/RoadmapPage'))
const RoadmapNodePage = lazy(() => import('./features/pages/RoadmapNodePage'))
const CustomRoadmapPage = lazy(() => import('./features/roadmaps/CustomRoadmapPage'))
const LibraryPage = lazy(() => import('./features/pages/LibraryPage'))
const CertificationsPage = lazy(() => import('./features/pages/CertificationsPage'))
const ProjectsPage = lazy(() => import('./features/pages/ProjectsPage'))
const AlgorithmsPage = lazy(() => import('./features/algorithms/AlgorithmsPage'))
const AlgorithmPage = lazy(() => import('./features/algorithms/AlgorithmPage'))
const AlgoRacePage = lazy(() => import('./features/algorithms/AlgoRacePage'))
const PathfindingLabPage = lazy(() => import('./features/algorithms/PathfindingLabPage'))
const DsaPracticeHubPage = lazy(() => import('./features/algorithms/DsaPracticeHubPage'))
const NotesVaultPage = lazy(() => import('./features/study/NotesVaultPage'))
const PortfolioPage = lazy(() => import('./features/study/PortfolioPage'))
const MockDrillsPage = lazy(() => import('./features/study/MockDrillsPage'))
const ReposPage = lazy(() => import('./features/repos/ReposPage'))
const StacksPage = lazy(() => import('./features/stacks/StacksPage'))

// Agent-owned modules are picked up if present.
const coa = Object.values(import.meta.glob<{ coaRoutes?: RouteObject[] }>('./features/coa/index.ts', { eager: true }))[0]
const galleryLoader = Object.values(import.meta.glob<{ default: ComponentType }>('./visuals/Gallery.tsx'))[0]
const Gallery = galleryLoader ? lazy(galleryLoader) : null

const page = (el: React.ReactNode) => <Suspense fallback={<div className="min-h-[60vh]" />}>{el}</Suspense>

const coaRoutes: RouteObject[] = coa?.coaRoutes?.length
  ? coa.coaRoutes.map((r) => ({ ...r, path: r.path?.replace(/^\/?coa\/?/, '') || undefined, index: r.path === '/coa' || r.path === 'coa' || r.index ? true : undefined } as RouteObject))
  : [{ index: true, element: <NotFound what="architecture module (still being built)" /> }]

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'languages', element: page(<LanguagesPage />) },
      { path: 'languages/:id', element: page(<LanguagePage />) },
      { path: 'functions', element: page(<FunctionsAtlasPage />) },
      { path: 'functions/:langId', element: page(<FunctionsAtlasPage />) },
      { path: 'linux', element: page(<TrackPage id="linux" />) },
      { path: 'linux/:id', element: page(<DistroPage />) },
      { path: 'git', element: page(<TrackPage id="git" />) },
      { path: 'hardware', element: page(<TrackPage id="hardware" />) },
      { path: 'dsa', element: page(<TrackPage id="dsa" />) },
      { path: 'dsa/practice', element: page(<DsaPracticeHubPage />) },
      { path: 'dsa/algorithms', element: page(<AlgorithmsPage />) },
      { path: 'dsa/algorithms/race', element: page(<AlgoRacePage />) },
      { path: 'dsa/algorithms/pathfinding', element: page(<PathfindingLabPage />) },
      { path: 'dsa/algorithms/:id', element: page(<AlgorithmPage />) },
      { path: 'notes', element: page(<NotesVaultPage />) },
      { path: 'portfolio', element: page(<PortfolioPage />) },
      { path: 'drills', element: page(<MockDrillsPage />) },
      { path: 'repos', element: page(<ReposPage />) },
      { path: 'stacks', element: page(<StacksPage />) },
      { path: 'roadmaps', element: page(<RoadmapsPage />) },
      { path: 'roadmaps/custom/:id', element: page(<CustomRoadmapPage />) },
      { path: 'roadmaps/:id', element: page(<RoadmapPage />) },
      { path: 'roadmaps/:id/:nodeId', element: page(<RoadmapNodePage />) },
      { path: 'library', element: page(<LibraryPage />) },
      { path: 'certifications', element: page(<CertificationsPage />) },
      { path: 'projects', element: page(<ProjectsPage />) },
      { path: 'coa', children: coaRoutes },
      { path: 'lab/visuals', element: Gallery ? page(<Gallery />) : <NotFound what="visual lab (still being built)" /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
