import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  useMediaQuery,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
} from "@mui/material";
import { NavLink, useLocation } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import { menus } from "./menuConfig";
import StockNotification from "@/components/common/StockNotification";
import UserMenu from "@/components/user/UserMenu";

export default function Navbar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();

  // ==========================
  // 📱 MOBILE NAV (BOTTOM)
  // ==========================
  if (isMobile) {
    return (
      <>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              FAST NOTE
            </Typography>
            <StockNotification />
            <UserMenu /> {/* 👈 CLEAN */}
          </Toolbar>
        </AppBar>
        <Paper
          sx={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1300,
          }}
          elevation={8}
        >
          <BottomNavigation value={location.pathname} showLabels={false}>
            {menus.map((menu) => {
              const Icon = menu.icon;
              const isActive = location.pathname === menu.path;

              return (
                <BottomNavigationAction
                  key={menu.path}
                  value={menu.path}
                  component={NavLink}
                  to={menu.path}
                  icon={<Icon />}
                  sx={{
                    color: isActive ? "primary.main" : "text.secondary",
                    "& .MuiSvgIcon-root": {
                      fontSize: isActive ? 28 : 24,
                      transition: "0.2s",
                    },
                  }}
                />
              );
            })}
          </BottomNavigation>
        </Paper>
      </>
    );
  }

  // ==========================
  // 💻 DESKTOP NAV (TOP)
  // ==========================
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          FAST NOTE
        </Typography>
        {menus.map((menu) => (
          <Button
            key={menu.path}
            color="inherit"
            component={NavLink}
            to={menu.path}
            sx={{
              "&.active": {
                borderBottom: "2px solid #fff",
              },
            }}
          >
            {menu.label}
          </Button>
        ))}
        <StockNotification />
        <UserMenu /> {/* 👈 CLEAN */}
      </Toolbar>
    </AppBar>
  );
}
