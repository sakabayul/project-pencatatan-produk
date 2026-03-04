import { createHashRouter } from "react-router-dom"

import MainLayout from "@/layouts/MainLayout"
import PublicLayout from "@/layouts/PublicLayout"

import LoginPage from "@/pages/login/LoginPage"
import SalesPage from "@/pages/SalesPage"
import ProductsPage from "@/pages/ProductsPage"
import GuardsPage from "@/pages/GuardsPage"
import ProductsCatalogPage from "@/pages/ProductsCatalogPage"
import ProductsAnalisisPage from "@/pages/ProductsAnalisisPage"
import NotFoundPage from "@/pages/NotFoundPage"
import RequireAuth from "@/auth/RequireAuth"
import ExportPage from "@/pages/user/export/ExportPage"
import AccountPage from "@/pages/user/AccountPage"
import PricingPage from "../pages/pricing/PricingPage"

export const router = createHashRouter([
  // 🔓 PUBLIC (TANPA NAVBAR)
  {
    element: <PublicLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
    ],
  },

  // 🔐 PRIVATE (DENGAN NAVBAR)
  {
    element: (
      <RequireAuth>
        <MainLayout />
      </RequireAuth>
    ),
    children: [
      { path: "/", element: <SalesPage /> },
      { path: "/analysis", element: <ProductsAnalisisPage />, handle: { feature: "analytics" } },
      { path: "/products", element: <ProductsPage /> },
      { path: "/guards", element: <GuardsPage /> },
      { path: "/catalog", element: <ProductsCatalogPage /> },
      { path: "/export", element: <ExportPage />, handle: { feature: "exportData" } },
      { path: "/account", element: <AccountPage /> },
      { path: "/pricing", element: <PricingPage /> },
    ],
  },

  { path: "*", element: <NotFoundPage /> },
])
