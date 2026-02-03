import { createBrowserRouter } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import SalesPage from "@/pages/SalesPage";
import AnalysisPage from "@/pages/AnalysisPage";
import ProductsPage from "@/pages/ProductsPage";
import GuardsPage from "@/pages/GuardsPage";
import ProductCatalogPage from "@/pages/ProductCatalogPage";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <SalesPage /> },
      { path: "/analysis", element: <AnalysisPage /> },
      { path: "/products", element: <ProductsPage /> },
      { path: "/guards", element: <GuardsPage /> },
      { path: "/catalog", element: <ProductCatalogPage /> },
    ],
  },
]);
