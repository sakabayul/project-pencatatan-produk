import { Box, Typography } from "@mui/material"
import { keyframes } from "@mui/system"

const dots = keyframes`
  0% { content: ""; }
  33% { content: "."; }
  66% { content: ".."; }
  100% { content: "..."; }
`

export default function DotsLoading({
  text = "Menyiapkan aplikasi",
}) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Typography
        variant="body1"
        sx={{
          "&::after": {
            content: '""',
            animation: `${dots} 1.5s infinite steps(3)`,
          },
        }}
      >
        {text}
      </Typography>
    </Box>
  )
}
