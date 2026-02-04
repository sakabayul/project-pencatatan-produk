import { Box, CircularProgress, Typography } from "@mui/material"
import { keyframes } from "@mui/system"

const pulse = keyframes`
  0% { opacity: .4; }
  50% { opacity: 1; }
  100% { opacity: .4; }
`

export default function AnimatedLoading({
  text = "Memuat data...",
}) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
      }}
    >
      <CircularProgress size={48} thickness={4} />

      <Typography
        variant="body2"
        sx={{
          animation: `${pulse} 1.5s ease-in-out infinite`,
          color: "text.secondary",
        }}
      >
        {text}
      </Typography>
    </Box>
  )
}
