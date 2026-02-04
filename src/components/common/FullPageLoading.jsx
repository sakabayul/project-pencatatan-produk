import { Box, CircularProgress, Typography } from "@mui/material"

export default function FullPageLoading({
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
        backgroundColor: "background.default",
      }}
    >
      <CircularProgress size={48} />

      <Typography
        variant="body2"
        color="text.secondary"
      >
        {text}
      </Typography>
    </Box>
  )
}
