import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Typography,
  Box,
  Divider
} from '@mui/material'
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useState, useMemo } from "react";
import { useAppSelector } from "@/app/hooks";

export default function StockNotification() {
  const products = useAppSelector(state => state.products)
  const [anchorEl, setAnchorEl] = useState(null)

  const notifications = useMemo(() => {
    return products.filter(p => p.stok < 5)
  }, [products])

  const hasCritical = notifications.some(p => p.stok === 0)

  if (notifications.length === 0) return null

  return (
    <>
      <IconButton color="inherit" onClick={e => setAnchorEl(e.currentTarget)}>
        <Badge
          badgeContent={notifications.length}
          color={hasCritical ? 'error' : 'warning'}
        >
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 1 }}
      >
        <Box px={2} py={1}>
          <Typography fontWeight={600}>
            Notifikasi Stok Produk
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Periksa produk yang perlu segera ditindak lanjuti
          </Typography>
        </Box>

        <Divider />

        {notifications.map(item => {
          const isOut = item.stok === 0

          return (
            <MenuItem
              key={item.id}
              sx={{ alignItems: 'flex-start', py: 1.5 }}
            >
              <Box>
                <Typography fontWeight={600}>
                  {item.nama_barang}
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    color: isOut ? 'error.main' : 'warning.main',
                    fontWeight: 600
                  }}
                >
                  {isOut ? 'Stok Habis' : 'Stok Menipis'} ({item.stok})
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ whiteSpace: 'normal' }}
                >
                  {isOut
                    ? 'Produk ini tidak dapat dijual. Segera lakukan pembelian ulang agar penjualan tidak terhenti.'
                    : 'Stok hampir habis. Disarankan melakukan restok dalam waktu dekat untuk menjaga kelancaran penjualan.'}
                </Typography>
              </Box>
            </MenuItem>
          )
        })}

        <Divider />

        <Box px={2} py={1}>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            💡 Tip: Lakukan pengecekan stok secara rutin untuk menghindari kehabisan produk.
          </Typography>
        </Box>
      </Menu>
    </>
  )
}
