import { useState } from "react"
import {
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Typography,
  Avatar,
  Box,
} from "@mui/material"
import LogoutIcon from "@mui/icons-material/Logout"
import AccountCircle from "@mui/icons-material/AccountCircle"
import FileDownloadIcon from "@mui/icons-material/FileDownload"
import PersonIcon from "@mui/icons-material/Person"
import LockIcon from "@mui/icons-material/Lock";
import ConfirmDialog from "@/components/common/ConfirmDialog"
import { useAuth } from "@/app/hooks"
import { useNavigate } from "react-router-dom"
import { canUseFeature } from "@/utils/planLimit";

export default function UserMenu({ setFeedback }) {
  const { user, subscriptions, logout } = useAuth()
  const [anchorEl, setAnchorEl] = useState(null)
  const [openModal, setOpenModal] = useState(false)
  
  const navigate = useNavigate()

  if (!user) return null

  const open = Boolean(anchorEl)

  const handleOpen = (e) => setAnchorEl(e.currentTarget)
  const handleClose = () => setAnchorEl(null)

  const handleLogout = async () => {
    await logout()
    handleClose()
  }
  const disabled = !canUseFeature(subscriptions, "exportData");

  return (
    <>
      <IconButton color="inherit" onClick={handleOpen}>
        {user.photoURL ? (
          <Avatar
            src={user.photoURL}
            alt={user.displayName}
            sx={{ width: 32, height: 32 }}
          />
        ) : (
          <AccountCircle />
        )}
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ mt: 1 }}
      >
        {/* INFO USER */}
        <Box px={2} py={1.5} maxWidth={260}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar
              src={user.photoURL}
              alt={user.displayName}
              sx={{ width: 40, height: 40 }}
            />
            <Box>
              <Typography variant="subtitle2" fontWeight={600} noWrap>
                {user.displayName || "Pengguna"}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
              >
                {user.email}
              </Typography>
            </Box>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            mt={1}
            display="block"
          >
            Anda sedang masuk menggunakan akun ini
          </Typography>
        </Box>

        <Divider />

        {/* AKSI */}
        <Box sx={{ my: 1 }}>
          <MenuItem
            onClick={() => {
              navigate("/account")
              handleClose()
            }}
            sx={{ gap: 1, pr: 2 }}
          >
            <PersonIcon fontSize="small" />
            Info Akun
          </MenuItem>
            
          <MenuItem
            onClick={(e) => {
              if (disabled) {
                e.preventDefault();

                setFeedback({
                  open: true,
                  status: "error",
                  message: "Fitur ini hanya tersedia untuk PRO 🚀",
                  redirectTo: "/pricing",
                });

                handleClose();
                return;
              }

              navigate("/export");
              handleClose();
            }}
            sx={{
              gap: 1,
              pr: 2,
              backgroundColor: disabled ? "rgba(255,0,0,0.05)" : "transparent",
            }}
          >
            <FileDownloadIcon fontSize="small" />

            Export Data

            {disabled && (
              <LockIcon
                sx={{
                  fontSize: 14,
                  ml: "auto",
                  color: "error.main",
                }}
              />
            )}
          </MenuItem>
        </Box>

        <Divider />
        
        <MenuItem
          onClick={() => setOpenModal(true)}
          sx={{ color: "error.main", gap: 1, mt: 1 }}
        >
          <LogoutIcon fontSize="small" />
          Keluar dari akun
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={openModal}
        title="Keluar dari Aplikasi?"
        description="Anda perlu login kembali untuk mengakses aplikasi."
        confirmText="Keluar"
        dangerNote={null}
        onCancel={() => setOpenModal(false)}
        onConfirm={() => {
          handleLogout()
          setOpenModal(false)
        }}
      />
    </>
  )
}
