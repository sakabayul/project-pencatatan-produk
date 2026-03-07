import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Autocomplete,
  FormControlLabel,
  Switch,
  IconButton,
  Popover,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hooks";
import { formatRupiah, showAfterDelay } from "@/utils/helper";
import { createProduct, updateProductById } from "@/services/productService";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const EMPTY_FORM = {
  name: "",
  priceBuy: "",
  priceSell: "",
  stock: "",
  notifStok: true,
};

export default function ProductFormModal({
  products,
  open,
  data,
  onClose,
  dispatch,
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [originalData, setOriginalData] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [delay, setDelay] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (data) {
      setOriginalData({
        name: data.name ?? "",
        priceBuy: Number(data.priceBuy ?? 0),
        priceSell: Number(data.priceSell ?? 0),
        stock: Number(data.stock ?? 0),
        notifStok: data.notifStok ?? true,
      });

      setForm({
        name: data.name ?? "",
        priceBuy: Number(data.priceBuy ?? 0),
        priceSell: Number(data.priceSell ?? 0),
        stock: Number(data.stock ?? 0),
        notifStok: data.notifStok ?? true,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, data]);

  const isChanged = JSON.stringify(form) !== JSON.stringify(originalData);

  // ======================
  // 🚀 HANDLE
  // ======================
  const handleSubmit = async () => {
    if (!form.name) return alert("Nama produk wajib diisi");
    if (!user?.workspaceId) return alert("Workspace tidak ditemukan!");

    const payload = {
      name: form.name,
      priceBuy: Number(form.priceBuy),
      priceSell: Number(form.priceSell),
      stock: Number(form.stock),
      notifStok: form.notifStok,
    };

    try {
      setLoading(true);

      if (data?.id) {
        // ✏️ EDIT
        await updateProductById(data.id, payload);
      } else {
        // ➕ ADD
        await createProduct(user.workspaceId, payload);
      }

      onClose();
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "success",
          message: "Berhasil menyimpan produk",
        },
      });
    } catch (err) {
      console.error(err);
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "error",
          message: "Gagal menyimpan produk!",
        },
      });
    } finally {
      setLoading(false);
    }
  };
  const handleOpenInfo = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseInfo = () => {
    setAnchorEl(null);
  };

  const openPopover = Boolean(anchorEl);
  const isDuplicate = products.some(
    p => p.name.toLowerCase() === form.name.toLowerCase()
  )

  useEffect(() => {
    if (isDuplicate && !data) {
      const clear = showAfterDelay(setDelay, 1000)
      return clear
    } else {
      setDelay(false)
    }
  }, [isDuplicate, data])

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {/* ======================
        🧾 HEADER
       ====================== */}
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" fontWeight={700} component={"div"}>
          {data ? "Edit Produk" : "Tambah Produk Baru"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Isi informasi produk dengan benar agar stok dan laporan tetap akurat
        </Typography>
      </DialogTitle>

      {/* ======================
        🧾 Body
       ====================== */}
      <DialogContent dividers>
        {/* ======================
          📦 INFO PRODUK
         ====================== */}
        <Typography fontWeight={600} mb={1}>
          Informasi Produk
        </Typography>

        <Autocomplete
          freeSolo
          options={products.map((p) => p.name)}
          value={form.name}
          onInputChange={(event, newValue) => {
            setForm({ ...form, name: newValue })
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Nama Produk"
              placeholder="Contoh: Bangku"
              margin="dense"
              helperText="Pilih dari produk yang sudah ada atau ketik nama baru"
              fullWidth
            />
          )}
        />
        {delay && (
          <Typography color="warning.main" fontSize={12} mt={0.5}>
            ⚠️ Produk mirip sudah ada: "{form?.name}"
          </Typography>
        )}

        {/* ======================
          💰 HARGA
         ====================== */}
        <Typography fontWeight={600} mt={3} mb={1}>
          Informasi Harga
        </Typography>

        <TextField
          label="Harga Beli / Modal"
          type="text"
          fullWidth
          margin="dense"
          value={formatRupiah(form.priceBuy)}
          onChange={(e) => {
            let value = e.target.value;

            // ambil angka saja
            value = value.replace(/\D/g, "");

            // hapus leading zero
            value = value.replace(/^0+(?!$)/, "");

            const numericValue = Number(value);

            setForm({ ...form, priceBuy: numericValue });
          }}
          helperText="Harga saat Anda membeli produk dari supplier"
          InputProps={{
            inputMode: "numeric",
            pattern: "[0-9]*",
            startAdornment: <Typography sx={{ mr: 1 }}>Rp</Typography>,
          }}
        />

        <TextField
          label="Harga Jual"
          type="text"
          fullWidth
          margin="dense"
          value={formatRupiah(form.priceSell)}
          onChange={(e) =>{
            let value = e.target.value;

            // Hanya angka
            value = value.replace(/\D/g, "");

            // Hapus leading zero (kecuali kalau memang 0)
            value = value.replace(/^0+(?!$)/, "");

            const numericValue = Number(value);

            setForm({ ...form, priceSell: numericValue })
          }}
          helperText="Harga yang dibayar pelanggan"
          InputProps={{
            inputMode: "numeric",
            pattern: "[0-9]*",
            startAdornment: <Typography sx={{ mr: 1 }}>Rp.</Typography>,
          }}
        />

        {/* ======================
          📈 PREVIEW LABA
         ====================== */}
        {form.priceBuy > 0 && form.priceSell > 0 && (
          <Box
            mt={2}
            p={1.5}
            borderRadius={1.5}
            bgcolor={
              form.priceSell - form.priceBuy >= 0
                ? "rgb(86, 255, 89)"
                : "error.light"
            }
          >
            <Typography variant="body2" color="#000000">
              Perkiraan laba per produk:
            </Typography>
            <Typography fontWeight={700} color="#000000">
              Rp. {(form.priceSell - form.priceBuy).toLocaleString()}
            </Typography>
          </Box>
        )}

        {/* ======================
          📦 STOK
         ====================== */}
        <Box>
          <Typography fontWeight={600} mt={3} mb={1}>
            Stok Awal
          </Typography>

          <Box display="flex" alignItems="center" gap={2}>
            <TextField
              label="Jumlah Stok"
              type="text"
              fullWidth
              margin="dense"
              value={form.stock}
              inputProps={{
                inputMode: "numeric",
                pattern: "[0-9]*",
              }}
              onChange={(e) => {
                let value = e.target.value;

                // Hanya angka
                value = value.replace(/\D/g, "");

                // Hapus leading zero (kecuali kalau memang 0)
                value = value.replace(/^0+(?!$)/, "");

                const numericValue = Math.max(0, Number(value));

                setForm({ ...form, stock: numericValue });
              }}
            />

            <Box mt={1}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography fontWeight={500}>
                  Notifikasi
                </Typography>

                <IconButton
                  size="small"
                  onClick={handleOpenInfo}
                  sx={{ color: "text.secondary" }}
                >
                  <InfoOutlinedIcon fontSize="inherit" />
                </IconButton>

                <Popover
                  open={openPopover}
                  anchorEl={anchorEl}
                  onClose={handleCloseInfo}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "left",
                  }}
                >
                  <Box p={2} maxWidth={250}>
                    <Typography variant="body2">
                      Sistem akan memberi peringatan saat stok berada di bawah batas minimum 5.
                    </Typography>
                  </Box>
                </Popover>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={form.notifStok}
                    onChange={(e) =>
                      setForm({ ...form, notifStok: e.target.checked })
                    }
                  />
                }
              />
            </Box>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Jumlah barang yang tersedia saat ini
          </Typography>
        </Box>
      </DialogContent>

      {/* ======================
        🔘 ACTION
       ====================== */}
      <DialogActions
        sx={{ p: 2, display: "flex", justifyContent: "space-between" }}
      >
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
              !form.priceBuy ||
              !form.priceSell ||
              !isChanged
            }
          >
            {loading
              ? "Menyimpan..."
              : data
                ? "Simpan"
                : "Tambah Produk"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
