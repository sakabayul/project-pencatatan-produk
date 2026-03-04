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
  useTheme,
  useMediaQuery
} from "@mui/material";
import { useState, useMemo } from "react";

import { useAuth } from "@/app/hooks";
import { createSale } from "@/services/salesService";
import { formatRupiah } from "@/utils/helper";
import { updateProductStock } from "@/services/productService";
import { useCatalogPageState } from "@/features/catalog/useCatalogPageState";

export default function KatalogPaymentModal({
  open,
  cart,
  total,
  onClose,
  onSuccess,
  guards = [],
}) {
  const { user } = useAuth();
  const { state, dispatch } = useCatalogPageState();
  const [loading, setLoading] = useState(false);

  const {
    cashierId,
    paymentMethod,
    discountType, // percent | nominal
    discountPercent,
    discountNominal,
  } = state;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const items = Object.values(cart);

  // ======================
  // 🚨 CEK STOK
  // ======================
  const outOfStockItems = useMemo(() => {
    return items.filter((item) => item.qty > item.stock);
  }, [items]);

  // ======================
  // 💳 HANDLE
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
        discountValue,
        finalTotal,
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
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "success",
          message: "Berhasil memproses pembayaran.",
        },
      });
    } catch (err) {
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "error",
          message: "Gagal memproses pembayaran!",
        },
      });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handleChangeDiscountType = (type) => {
    dispatch({ type: "SET_DISCOUNT_TYPE", payload: type })

    // reset nilai sebelumnya
    dispatch({ type: "SET_DISCOUNT_PERCENT", payload: 0 })
    dispatch({ type: "SET_DISCOUNT_NOMINAL", payload: 0 })
  };

  const discountValue = useMemo(() => {
    if (discountType === "percent") {
      return Math.min((discountPercent / 100) * total, total);
    }
    return Math.min(discountNominal, total);
  }, [discountType, discountPercent, discountNominal, total]);

  const finalTotal = useMemo(() => {
    return Math.max(total - discountValue, 0);
  }, [total, discountValue]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md"  fullScreen={isMobile}>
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
          📦 DETAIL PRODUK
         ====================== */}
        <Typography fontWeight={600} mb={1}>
          Detail Produk
        </Typography>
        <TableContainer>
          <Table size="small" sx={{ minWidth: 440 }}>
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
                  <TableCell>
                    <Typography color={item.stock > 0? "" : "error.main"}>
                      {item.name}
                    </Typography>
                    {!item.stock > 0 && (
                      <Typography variant="caption" color="warning.main">
                          ⚠ Stok tinggal {item.stock}.
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell>
                    <Box display={"flex"} flexDirection={"column"}>
                      <TextField
                        type="text"
                        size="small"
                        value={formatRupiah(item.priceSell)}
                        inputProps={{
                          inputMode: "numeric",
                          pattern: "[0-9]*",
                        }}
                        onChange={(e) => {
                          let value = e.target.value;

                          // hanya angka
                          value = value.replace(/\D/g, "");

                          // hapus leading zero
                          value = value.replace(/^0+(?!$)/, "");

                          const numericValue = Number(value);

                          const newCart = {
                            ...cart,
                            [item.product_id]: {
                              ...cart[item.product_id],
                              priceSell: numericValue,
                            },
                          };

                          dispatch({
                            type: "SET_CART",
                            payload: newCart,
                          });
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
                    <Box
                      display="flex"
                      flexDirection="column"
                      alignItems="flex-end"
                    >
                      {(() => {
                        const totalJual = item.qty * item.priceSell;
                        const totalModal = item.qty * item.priceBuy;
                        const untung = totalJual - totalModal;

                        return (
                          <>
                            <Typography fontWeight={600}>
                              Rp {totalJual.toLocaleString("id-ID")}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Modal: Rp {totalModal.toLocaleString("id-ID")}
                            </Typography>

                            <Typography
                              variant="caption"
                              color={untung > 0 ? "success.main" : "error.main"}
                              fontWeight={500}
                            >
                              {untung > 0 ? "Untung" : "Rugi"}: Rp{" "}
                              {untung.toLocaleString("id-ID")}
                            </Typography>
                          </>
                        );
                      })()}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* ======================
          🧾 DISKON
         ====================== */}
        <Box
          sx={{
            p: 2,
            my: 2,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography fontWeight={600} mb={1}>
            Diskon
          </Typography>

          {/* Pilihan tipe diskon */}
          <Box display="flex" gap={2} mb={2}>
            <Button
              variant={discountType === "nominal" ? "contained" : "outlined"}
              size="small"
              onClick={() => handleChangeDiscountType("nominal")}
            >
              Nominal (Rp)
            </Button>

            <Button
              variant={discountType === "percent" ? "contained" : "outlined"}
              size="small"
              onClick={() => handleChangeDiscountType("percent")}
            >
              Percent (%)
            </Button>
          </Box>

          {/* Input Diskon */}
          {discountType === "percent" ? (
            <TextField
              label="Diskon (%)"
              type="text"
              fullWidth
              value={discountPercent}
              onChange={(e) => {
                let val = e.target.value.replace(/\D/g, "");
                if (val > 100) val = 100;
                if (val < 0) val = 0;
                
                dispatch({ type: "SET_DISCOUNT_PERCENT", payload: Number(val) })
              }}
              inputProps={{ min: 0, max: 100 }}
            />
          ) : (
            <TextField
              label="Diskon (Rp)"
              type="text"
              fullWidth
              value={formatRupiah(discountNominal)}
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, "");
                dispatch({ type: "SET_DISCOUNT_NOMINAL", payload: Number(value) })
              }}
            />
          )}

          {/* Preview hasil diskon */}
          <Box mt={2}>
            <Typography variant="body2" color="text.secondary">
              Potongan
            </Typography>
            <Typography fontWeight={600} color="error.main">
              - Rp {discountValue.toLocaleString("id-ID")}
            </Typography>
          </Box>
        </Box>

        {/* ======================
          🧾 RINGKASAN TOTAL
         ====================== */}
        <Box
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            bgcolor: "grey.100",
          }}
        >
          {/* TOTAL BELANJA */}
          <Box display="flex" justifyContent="space-between" mb={0.5}>
            <Typography variant="body2" color="text.secondary">
              Total Belanja
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              Rp {total.toLocaleString("id-ID")}
            </Typography>
          </Box>

          {/* DISKON */}
          <Box display="flex" justifyContent="space-between" mb={0.5}>
            <Typography variant="body2" color="text.secondary">
              Diskon
            </Typography>
            <Typography variant="body2" color="error.main" fontWeight={500}>
              - Rp {discountValue.toLocaleString("id-ID")}
            </Typography>
          </Box>

          {/* GARIS PEMISAH */}
          <Box
            sx={{
              borderTop: "1px dashed",
              borderColor: "divider",
              my: 1,
            }}
          />

          {/* TOTAL BAYAR */}
          <Box display="flex" justifyContent="space-between">
            <Typography variant="body2" fontWeight={600}>
              Total Bayar
            </Typography>
            <Typography variant="body1" fontWeight={700}>
              Rp {finalTotal.toLocaleString("id-ID")}
            </Typography>
          </Box>
        </Box>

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
            onChange={(e) => dispatch({ type: "SET_CASHIER_ID", payload: e.target.value })}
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
            onChange={(e) => dispatch({ type: "SET_PAYMENT_METHOD", payload: e.target.value })}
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
