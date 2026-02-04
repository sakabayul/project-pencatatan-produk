import { Box, Typography, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      height="60vh"
      gap={2}
    >
      <Typography variant="h4">404</Typography>
      <Typography color="text.secondary">
        Halaman tidak ditemukan
      </Typography>

      <Button variant="contained" onClick={() => navigate('/')}>
        Kembali ke Beranda
      </Button>
    </Box>
  )
}
