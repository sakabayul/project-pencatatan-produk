import React from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import { Provider } from "react-redux"
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"

import { store } from "@/app/store"
import { router } from "@/router/AppRouter"
import theme from "@/theme/muiTheme"

import AppLoader from "@/components/common/AppLoader"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppLoader>
          <RouterProvider router={router} />
        </AppLoader>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
)
