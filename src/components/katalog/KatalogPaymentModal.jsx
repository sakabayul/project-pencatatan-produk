import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Typography,
  Alert,
  Box,
  TableContainer,
} from "@mui/material";
import { useState, useMemo } from "react";

import { useAuth } from "@/app/hooks";
import { createSale } from "@/services/salesService";
import { updateProductStock } from "@/services/productService";

export default function KatalogPaymentModal({
  open,
  cart,
  total,
  onClose,
  onSuccess,
  guards = [],
  setFeedback,
  setCart,
}) {
  const { user } = useAuth();

  const items = Object.values(cart);

  const [cashierId, setCashierId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Tunai");
  const [loading, setLoading] = useState(false);

  // ======================
  // 🚨 CEK STOK
  // ======================
  const outOfStockItems = useMemo(() => {
    return items.filter((item) => item.qty > item.stock);
  }, [items]);

  // ======================
  // 💳 HANDLE PAY
  // ======================
  const handlePay = async () => {
    if (!user?.workspaceId) return;
    if (!cashierId) return;

    try {
      setLoading(true);

      // 1️⃣ Simpan penjualan
      await createSale(user.workspaceId, {
        items: items.map((item) => ({
          productId: item.product_id,
          name: item.name,
          priceSell: item.priceSell,
          priceBuy: item.priceBuy,
          qty: item.qty,
          subtotal: item.qty * item.priceSell,
        })),
        total,
        paymentMethod,
        cashierId,
        namePenjaga: guards.find((g) => g.id === cashierId)?.name || "",
        createdAt: new Date(),
      });

      // 2️⃣ Update stok produk
      await Promise.all(
        items.map((item) =>
          updateProductStock(item.product_id, item.stock - item.qty),
        ),
      );

      onSuccess();
      setFeedback({
        open: true,
        status: "success",
        message: "Berhasil memproses pembayaran.",
      });
    } catch (err) {
      setFeedback({
        open: true,
        status: "error",
        message: `Gagal memproses pembayaran!`,
      });
      console.error("Gagal memproses pembayaran:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* ======================
        🧾 HEADER
       ====================== */}
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" fontWeight={700} component="div">
          Konfirmasi Pembayaran
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Periksa kembali pesanan sebelum menyelesaikan transaksi
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        {/* ======================
          ⚠️ STOK WARNING
         ====================== */}
        {outOfStockItems.length > 0 && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography fontWeight={600}>
              Beberapa produk tidak mencukupi stok
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Silakan kurangi jumlah atau lakukan restok terlebih dahulu.
            </Typography>

            <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0 }}>
              {outOfStockItems.map((item) => (
                <li key={item.product_id}>
                  <strong>{item.name}</strong> — tersedia {item.stock}, diminta{" "}
                  {item.qty}
                </li>
              ))}
            </Box>
          </Alert>
        )}

        {/* ======================
          🧾 RINGKASAN TOTAL
         ====================== */}
        <Box
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            bgcolor: "grey.100",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              Total yang harus dibayar
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              Rp {total.toLocaleString()}
            </Typography>
          </Box>
        </Box>

        {/* ======================
          📦 DETAIL PRODUK
         ====================== */}
        <Typography fontWeight={600} mb={1}>
          Detail Produk
        </Typography>
        <TableContainer>
          <Table size="small" sx={{ minWidth: 400 }}>
            <TableHead>
              <TableRow>
                <TableCell>Produk</TableCell>
                <TableCell>Harga</TableCell>
                <TableCell align="center">Qty</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {items.map((item) => (
                <TableRow key={item.product_id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>
                    <Box display={"flex"} flexDirection={"column"}>
                      <TextField
                        type="text"
                        size="small"
                        value={item.priceSell}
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

                          const numericValue = Number(value);

                          setCart((prev) => ({
                            ...prev,
                            [item.product_id]: {
                              ...prev[item.product_id],
                              priceSell: numericValue,
                            },
                          }));
                        }}
                        sx={{
                          width: {
                            xs: 100,
                            md: 180,
                          },
                        }}
                      />

                      <Typography variant="caption" color="text.secondary">
                        Modal: Rp {item.priceBuy.toLocaleString("id-ID")}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">{item.qty}</TableCell>
                  <TableCell align="right">
                    <Box display="flex" flexDirection="column" alignItems="flex-end">
                      {(() => {
                        const totalJual = item.qty * item.priceSell
                        const totalModal = item.qty * item.priceBuy
                        const untung = totalJual - totalModal

                        return (
                          <>
                            <Typography
                              fontWeight={600}
                            >
                              Rp {totalJual.toLocaleString("id-ID")}
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                              Modal: Rp {totalModal.toLocaleString("id-ID")}
                            </Typography>

                            <Typography
                              variant="caption"
                              color={untung > 0 ? "success.main" : "error.main"}
                              fontWeight={500}
                            >
                              {untung > 0 ? "Untung" : "Rugi"}: Rp {untung.toLocaleString("id-ID")}
                            </Typography>
                          </>
                        )
                      })()}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* ======================
          👮 PENJAGA & 💳 METODE
         ====================== */}
        <Box
          mt={3}
          display="grid"
          gridTemplateColumns={{ xs: "1fr", md: "1fr 1fr" }}
          gap={2}
        >
          <TextField
            id="cashier"
            select
            label="Petugas / Penjaga"
            helperText="Pilih siapa yang melayani transaksi ini"
            fullWidth
            value={cashierId}
            onChange={(e) => setCashierId(e.target.value)}
          >
            {guards.map((g) => (
              <MenuItem key={g.id} value={g.id}>
                {g.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            id="paymentMethod"
            name="paymentMethod"
            select
            label="Metode Pembayaran"
            helperText="Cara pelanggan melakukan pembayaran"
            fullWidth
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <MenuItem value="Tunai">Tunai</MenuItem>
            <MenuItem value="QRIS">QRIS</MenuItem>
            <MenuItem value="Transfer">Transfer</MenuItem>
          </TextField>
        </Box>
      </DialogContent>

      {/* ======================
        🔘 ACTION
       ====================== */}
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Batal
        </Button>
        <Button
          variant="contained"
          size="large"
          disabled={loading || outOfStockItems.length > 0 || !cashierId}
          onClick={handlePay}
        >
          {loading ? "Memproses Pembayaran..." : "Bayar Sekarang"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
