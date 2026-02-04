import { Box, Typography, Grid, Button } from "@mui/material"
import emptyImage from "@/assets/empty-state.png"

export default function EmptyState({
  title = "Data Kosong",
  description = "Belum ada data yang bisa ditampilkan",
  height = 260,
  handleAdd,
}) {
  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.9,
      }}
    >
      <Box
        component="img"
        src={emptyImage}
        alt="Empty Data"
        sx={{
          height,
          maxWidth: "100%",
          mb: 2,
        }}
      />

      <Typography variant="h6" fontWeight={600}>
        {title}
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        align="center"
        maxWidth={360}
      >
        {description}
      </Typography>

      {typeof handleAdd === "function" && (
        <Button
          sx={{ mt: 2 }}
          variant="contained"
          onClick={handleAdd}
        >
          Tambahkan
        </Button>
      )}
    </Box>
  )
}
