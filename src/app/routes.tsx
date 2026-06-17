import { createBrowserRouter } from "react-router";
import { LandingPage } from "./pages/LandingPage";
import { AuthPage } from "./pages/AuthPage";
import { OverviewDashboard } from "./pages/OverviewDashboard";
import { HiveDetail } from "./pages/HiveDetail";
import { MapsPage } from "./pages/MapsPage";
import { DiseaseDetection } from "./pages/DiseaseDetection";
import { Settings } from "./pages/Settings";
import { NotFound } from "./pages/NotFound";
import { Layout } from "./components/Layout";

export const router = createBrowserRouter([
  { path: "/", Component: LandingPage },
  { path: "/login", Component: AuthPage },
  {
    // Pathless layout route: gates auth + provides the app shell.
    Component: Layout,
    children: [
      { path: "/overview", Component: OverviewDashboard },
      { path: "/hive/:id", Component: HiveDetail },
      { path: "/maps", Component: MapsPage },
      { path: "/disease", Component: DiseaseDetection },
      { path: "/settings", Component: Settings },
    ],
  },
  { path: "*", Component: NotFound },
]);
