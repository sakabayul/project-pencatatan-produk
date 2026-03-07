import {
  AppBar,
  Toolbar,
  Button,
  useMediaQuery,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Box
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import LockIcon from "@mui/icons-material/Lock";
import Logo from "@/assets/Logo-SB-Capital-Caption-Right.png";

import { useAuth } from "@/app/hooks";
import { NavLink, useLocation } from "react-router-dom";
import { menus } from "./menuConfig";
import StockNotification from "@/components/common/StockNotification";
import UserMenu from "@/components/user/UserMenu";
import { canUseFeature } from "@/utils/planLimit";

export default function Navbar({ setFeedback }) {
  const { subscriptions } = useAuth();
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
            <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
              <img
                src={Logo}
                alt="SB Capital"
                style={{ height: 40, background: "transparent" }}
              />
            </Box>

            <StockNotification />
            <UserMenu setFeedback={setFeedback} />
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
              const disabled = menu.feature && !canUseFeature(subscriptions, menu.feature)
              
              return (
                <BottomNavigationAction
                  key={menu.path}
                  value={menu.path}
                  component={NavLink}
                  to={menu.path}
                  onClick={(e) => {
                     const notAllowed =
                      menu.feature &&
                      !canUseFeature(subscriptions, menu.feature);

                    if (notAllowed) {
                      e.preventDefault(); // ⛔ hentikan navigation

                      setFeedback({
                        open: true,
                        status: "error",
                        message: "Fitur ini hanya tersedia untuk PRO 🚀",
                        redirectTo: "/pricing",
                      });
                    }
                  }}
                  icon={
                    <Box position="relative" display="inline-flex">
                      <Icon />

                      {disabled && (
                          <LockIcon
                            sx={{
                              position: "absolute",
                              top: -11,
                              right: -15,
                              transform: "scale(0.9)", // perkecil lagi
                              color: "error.main",
                            }}
                          />
                        )}
                    </Box>
                  }
                  sx={{
                    color: isActive ? "primary.main" : "text.secondary",
                    "& .MuiSvgIcon-root": {
                      fontSize: isActive ? 28 : 24,
                      transition: "0.2s",
                    },
                    background: disabled? "#ffd3d3" : ""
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
      <Toolbar sx={{
          px: {
            xs: 1, // mobile
            sm: 4, // tablet
            md: 20, // desktop
          },
        }}>
        <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
          <img
            src={Logo}
            alt="SB Capital"
            style={{ height: 40 }}
          />
        </Box>

        {menus.map((menu) => {
          const disabled =
            menu.feature &&
            !canUseFeature(subscriptions, menu.feature);

          return (
            <Button
              key={menu.path}
              color="inherit"
              component={NavLink}
              to={menu.path}
              onClick={(e) => {
                if (disabled) {
                  e.preventDefault();

                  setFeedback({
                    open: true,
                    status: "error",
                    message: "Fitur ini hanya tersedia untuk PRO 🚀",
                    redirectTo: "/pricing",
                  });
                }
              }}
              sx={{
                position: "relative",
                backgroundColor: disabled ? "" : "transparent",
                color: disabled ? "#ffacac" : "white",
                "&.active": {
                  borderBottom: "2px solid #fff",
                },

                display: "flex",
                alignItems: "center",
                gap: 0.5,
              }}
            >
              {menu.label}

              {disabled && (
                <LockIcon
                  sx={{
                    position: "absolute",
                    top: -3,
                    right: -3,
                    transform: "scale(0.9)", // perkecil lagi
                    color: "error.main",
                  }}
                />
              )}
            </Button>
          );
        })}
        <StockNotification />
        <UserMenu setFeedback={setFeedback} />
      </Toolbar>
    </AppBar>
  );
}
