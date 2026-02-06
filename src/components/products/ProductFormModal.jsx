import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hooks";
import {
  createProduct,
  updateProductById,
} from "@/services/productService";

const EMPTY_FORM = {
  name: "",
  priceBuy: "",
  priceSell: "",
  stock: "",
};

export default function ProductFormModal({ open, data, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (data) {
      setForm({
        name: data.name ?? "",
        priceBuy: String(data.priceBuy ?? ""),
        priceSell: String(data.priceSell ?? ""),
        stock: String(data.stock ?? ""),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, data]);

  const handleSubmit = async () => {
    if (!form.name) return alert("Nama produk wajib diisi");
    if (!user?.workspaceId) return alert("Workspace tidak ditemukan");

    const payload = {
      name: form.name,
      priceBuy: Number(form.priceBuy),
      priceSell: Number(form.priceSell),
      stock: Number(form.stock),
    };

    try {
      setLoading(true);

      if (data?.id) {
        // UPDATE
        await updateProductById(data.id, payload);
      } else {
        // CREATE
        await createProduct(user.workspaceId, payload);
      }

      onClose();
    } catch (err) {
      console.error("Gagal simpan produk:", err);
      alert("Gagal menyimpan produk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>
        {data ? "Edit Produk" : "Tambah Produk"}
      </DialogTitle>

      <DialogContent>
        <TextField
          label="Nama Barang"
          fullWidth
          margin="dense"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <TextField
          label="Harga Asli"
          type="number"
          fullWidth
          margin="dense"
          value={form.priceBuy}
          onChange={(e) =>
            setForm({ ...form, priceBuy: e.target.value })
          }
        />

        <TextField
          label="Harga Jual"
          type="number"
          fullWidth
          margin="dense"
          value={form.priceSell}
          onChange={(e) =>
            setForm({ ...form, priceSell: e.target.value })
          }
        />

        <TextField
          label="Stok"
          type="number"
          fullWidth
          margin="dense"
          value={form.stock}
          onChange={(e) =>
            setForm({ ...form, stock: e.target.value })
          }
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Batal
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
