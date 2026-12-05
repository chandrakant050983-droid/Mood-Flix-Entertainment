/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { InspectorDrawer } from "./components/InspectorDrawer";
import { ShellLayout } from "./components/ShellLayout";
import { ChitraProvider, useChitra } from "./context/ChitraContext";
import { AISearchView } from "./views/AISearchView";
import { HomeDashboardView } from "./views/HomeDashboardView";
import { MoodSelectionView } from "./views/MoodSelectionView";
import { ParentalControlsView } from "./views/ParentalControlsView";
import {
  DiscoverView,
  NotificationsView,
  ProfileView,
  SettingsView,
  WatchHistoryView,
  WatchlistView,
} from "./views/SupportingViews";

function ChitraRouter() {
  const { activeRoute } = useChitra();

  switch (activeRoute) {
    case "home":
      return <HomeDashboardView />;
    case "discover":
      return <DiscoverView />;
    case "mood-selection":
      return <MoodSelectionView />;
    case "search":
      return <AISearchView />;
    case "watchlist":
      return <WatchlistView />;
    case "watch-history":
      return <WatchHistoryView />;
    case "notifications":
      return <NotificationsView />;
    case "profile":
      return <ProfileView />;
    case "parental-controls":
      return <ParentalControlsView />;
    case "settings":
      return <SettingsView />;
    default:
      return <HomeDashboardView />;
  }
}

export default function App() {
  return (
    <ChitraProvider>
      <ShellLayout>
        <ChitraRouter />
      </ShellLayout>
      <InspectorDrawer />
    </ChitraProvider>
  );
}
