import {
  Box,
  Button,
  Typography,
  Paper,
  Divider,
} from "@mui/material"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { signInWithPopup } from "firebase/auth"
import { useAuth } from "@/app/hooks"
import { auth, googleProvider } from "@/lib/firebase"
import GoogleIcon from "@mui/icons-material/Google"
import { handleUserLogin } from "@/services/authService"
import FeedbackModal from "@/components/common/FeedbackModal";

export default function LoginPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await handleUserLogin(result.user);
    } catch (error) {
      setFeedback({
        open: true,
        status: "error",
        message: `Gagal login!`,
      });
      console.error(error)
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#c6c6c6",
        px: 4,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: 4,
          borderRadius: 3,
        }}
      >
        {/* BRAND */}
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" fontWeight={700}>
            FAST NOTE
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            Masuk untuk melanjutkan ke dashboard
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* LOGIN BUTTON */}
        <Button
          fullWidth
          variant="contained"
          size="large"
          startIcon={<GoogleIcon />}
          onClick={handleLogin}
          sx={{
            textTransform: "none",
            py: 1.2,
            borderRadius: 2,
          }}
        >
          Login dengan Google
        </Button>

        {/* FOOTER */}
        <Typography
          variant="caption"
          color="text.secondary"
          textAlign="center"
          display="block"
          mt={3}
        >
          Dengan login, kamu menyetujui Syarat & Kebijakan Privasi
        </Typography>
      </Paper>

      <FeedbackModal
        open={feedback.open}
        status={feedback.status}
        message={feedback.message}
        onClose={() => setFeedback({ ...feedback, open: false })}
      />
    </Box>
  )
}
