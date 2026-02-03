import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  useMediaQuery,
  BottomNavigation,
  BottomNavigationAction,
  Paper
} from "@mui/material"
import { NavLink, useLocation } from "react-router-dom"
import { useTheme } from '@mui/material/styles'
import StockNotification from "@/components/common/StockNotification"
import { menus } from './menuConfig'

export default function Navbar() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const location = useLocation()

  // ==========================
  // 📱 MOBILE NAV (BOTTOM)
  // ==========================
  if (isMobile) {
    return (
      <Paper
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1300 }}
        elevation={8}
      >
        <BottomNavigation value={location.pathname} showLabels={false}>
          {menus.map(menu => {
            const Icon = menu.icon

            return (
              <BottomNavigationAction
                key={menu.path}
                icon={<Icon />}
                component={NavLink}
                to={menu.path}
              />
            )
          })}
        </BottomNavigation>
      </Paper>
    )
  }

  // ==========================
  // 💻 DESKTOP NAV (TOP)
  // ==========================
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          POS UMKM
        </Typography>

        {menus.map(menu => (
          <Button
            key={menu.path}
            color="inherit"
            component={NavLink}
            to={menu.path}
            sx={{
              "&.active": {
                borderBottom: "2px solid #fff"
              }
            }}
          >
            {menu.label}
          </Button>
        ))}

        <StockNotification />
      </Toolbar>
    </AppBar>
  )
}
