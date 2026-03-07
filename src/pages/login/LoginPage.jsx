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
import FeedbackModal from "@/components/common/FeedbackModal";
import Logo from "@/assets/Logo-SB-Capital-Caption.png";

export default function LoginPage() {
  const { isAuthenticated, authError } = useAuth()
  const navigate = useNavigate()

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    title: "",
    message: "",
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const time = setTimeout(() => {
      if (authError) {
        setFeedback({
          open: true,
          status: "error",
          title: "Login Gagal!",
          message: authError.message,
        })
      }
    }, 0);

    return () => clearTimeout(time);
  }, [authError])

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setFeedback({
        open: true,
        status: "error",
        title: "Login Gagal!",
        message: error.message,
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
          <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img
              src={Logo}
              alt="SB Capital"
              style={{ height: 140 }}
            />
          </Box>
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
        title={feedback.title}
        message={feedback.message}
        onClose={() => setFeedback({ ...feedback, open: false })}
      />
    </Box>
  )
}
