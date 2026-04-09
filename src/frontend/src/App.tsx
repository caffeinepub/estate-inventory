import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import CapturePage from "./pages/CapturePage";
import EditItemPage from "./pages/EditItemPage";
import InventoryPage from "./pages/InventoryPage";
import ItemDetailPage from "./pages/ItemDetailPage";

const rootRoute = createRootRoute({
  component: Outlet,
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: InventoryPage,
});

const captureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/capture",
  component: CapturePage,
});

const itemDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/item/$id",
  component: ItemDetailPage,
});

const editItemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/item/$id/edit",
  component: EditItemPage,
});

const routeTree = rootRoute.addChildren([
  inventoryRoute,
  captureRoute,
  itemDetailRoute,
  editItemRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
