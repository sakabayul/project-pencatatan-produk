import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";

const FeedbackModal = ({
  open,
  onClose,
  status = "success", // "success" | "error"
  title,
  message,
}) => {
  const isSuccess = status === "success";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent>
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          textAlign="center"
          gap={1.5}
          py={2}
        >
          {/* ICON */}
          {isSuccess ? (
            <CheckCircleIcon sx={{ fontSize: 64, color: "success.main" }} />
          ) : (
            <ErrorIcon sx={{ fontSize: 64, color: "error.main" }} />
          )}

          {/* TITLE */}
          <Typography variant="h6" fontWeight={600}>
            {title ||
              (isSuccess
                ? "Proses Berhasil"
                : "Proses Gagal")}
          </Typography>

          {/* MESSAGE */}
          <Typography variant="body2" color="text.secondary">
            {message ||
              (isSuccess
                ? "Perubahan sudah tersimpan dan data berhasil diperbarui."
                : "Terjadi kesalahan. Silakan coba lagi atau periksa data yang dimasukkan.")}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
        <Button
          variant="contained"
          color={isSuccess ? "success" : "error"}
          onClick={onClose}
          sx={{ minWidth: 120 }}
        >
          OK, Mengerti
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FeedbackModal;
