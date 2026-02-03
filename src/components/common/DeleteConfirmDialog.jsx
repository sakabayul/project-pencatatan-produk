import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography
} from '@mui/material'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'

export default function DeleteConfirmDialog({
  open,
  title = 'Hapus Data',
  description = 'Apakah kamu yakin ingin menghapus data ini?',
  onCancel,
  onConfirm
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <WarningAmberIcon color="error" />
        {title}
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel}>
          Batal
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
        >
          Hapus
        </Button>
      </DialogActions>
    </Dialog>
  )
}
