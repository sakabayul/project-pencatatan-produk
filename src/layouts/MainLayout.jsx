import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import Navbar from "../layouts/navbar/Navbar.jsx";

export default function MainLayout() {
  return (
    <>
      <Navbar />
      <Box
        py={2}
        sx={{
          px: {
            xs: 1, // mobile
            sm: 4, // tablet
            md: 20, // desktop
          },
        }}
      >
        <Outlet />
      </Box>
    </>
  );
}
