import { createHashRouter } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import SalesPage from "@/pages/SalesPage";
import ProductsPage from "@/pages/ProductsPage";
import GuardsPage from "@/pages/GuardsPage";
import ProductCatalogPage from "@/pages/ProductCatalogPage";
import ProdukAnalisis from "@/pages/ProdukAnalisis";
import NotFoundPage from "@/pages/NotFoundPage";

export const router = createHashRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <SalesPage /> },
      { path: "/analysis", element: <ProdukAnalisis /> },
      { path: "/products", element: <ProductsPage /> },
      { path: "/guards", element: <GuardsPage /> },
      { path: "/catalog", element: <ProductCatalogPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
