import React from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider } from "react-router-dom"
// import { Provider } from "react-redux"
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"

// import { store } from "@/app/store"
import { router } from "@/router/AppRouter"
import theme from "@/theme/muiTheme"

import AppLoader from "@/components/common/AppLoader"
import AuthProvider from "@/auth/AuthProvider"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* <Provider> */}
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider> {/* 🔐 WAJIB */}
          <AppLoader>
            <RouterProvider router={router} />
          </AppLoader>
        </AuthProvider>
      </ThemeProvider>
    {/* </Provider> */}
  </React.StrictMode>
)
