import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
} from "@mui/material";
import { useEffect, useState } from "react";
import { addGuard, updateGuard } from "@/services/guardService";
import { useAuth } from "@/app/hooks";

const EMPTY_FORM = {
  name: "",
  phone: "",
};

export default function GuardFormModal({
  open,
  data,
  onClose,
  dispatch,
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [originalData, setOriginalData] = useState({});

  // ======================
  // 🔥 INIT FORM
  // ======================
  useEffect(() => {
    if (!open) return;

    if (data) {
      setOriginalData({
        name: String(data.name ?? ""),
        phone: String(data.phone ?? ""),
      });

      setForm({
        name: String(data.name ?? ""),
        phone: String(data.phone ?? ""),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, data]);

  const isChanged = JSON.stringify(form) !== JSON.stringify(originalData);

  // ======================
  // 🚀 SUBMIT
  // ======================
  const handleSubmit = async () => {
    if (!form.name) {
      alert("Nama wajib diisi");
      return;
    }

    if (!user?.workspaceId) {
      alert("Workspace tidak ditemukan");
      return;
    }

    try {
      setLoading(true);

      if (data) {
        // ✏️ EDIT
        await updateGuard(data.id, {
          ...form,
          updatedAt: new Date(),
        });
      } else {
        // ➕ ADD
        await addGuard(user.workspaceId, {
          ...form,
          active: true,
        });
      }

      onClose();
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "success",
          message: "Berhasil menyimpan penjaga",
        },
      });
    } catch (err) {
      console.error(err);
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "error",
          message: "Gagal menyimpan penjaga!",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {/* ======================
        👮 HEADER
       ====================== */}
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" fontWeight={700} component={"div"}>
          {data ? "Edit Data Penjaga" : "Tambah Penjaga Baru"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Data penjaga akan digunakan pada transaksi dan laporan penjualan
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        {/* ======================
          🧍 IDENTITAS
         ====================== */}
        <Typography fontWeight={600} mb={1}>
          Identitas Penjaga
        </Typography>

        <TextField
          label="Nama Penjaga"
          placeholder="Contoh: Bayu Pratama"
          fullWidth
          margin="dense"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          helperText="Nama akan ditampilkan di struk dan laporan penjualan"
        />

        <TextField
          label="Nomor HP"
          placeholder="08xxxxxxxxxx"
          fullWidth
          margin="dense"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          helperText="Digunakan jika perlu menghubungi penjaga"
          inputProps={{
            inputMode: "numeric",
            pattern: "[0-9]*",
          }}
        />

        {/* ======================
          ℹ️ INFO TAMBAHAN
         ====================== */}
        <Box mt={2} p={1.5} borderRadius={1.5} bgcolor="info.light">
          <Typography variant="body2">💡 Tips:</Typography>
          <Typography variant="caption">
            Pastikan nama dan nomor sesuai agar laporan penjualan tetap akurat.
          </Typography>
        </Box>
      </DialogContent>

      {/* ======================
        🔘 ACTION
       ====================== */}
      <DialogActions sx={{ p: 2, display: "flex", justifyContent: "space-between" }}>
        <Box>
          {data && (
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                dispatch({ type: "OPEN_CONFIRM" })
              }}
            >
              Hapus
            </Button>
          )}
        </Box>

        <Box>
          <Button onClick={onClose} disabled={loading}>
            Batal
          </Button>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={
              loading ||
              !form.name ||
              !form.phone ||
              !isChanged
            }
          >
            {loading
              ? "Menyimpan Data..."
              : data
                ? "Simpan Perubahan"
                : "Tambah Penjaga"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
