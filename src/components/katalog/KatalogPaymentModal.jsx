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
} from "@mui/material"
import { useState, useMemo } from "react"

import { useAuth } from "@/app/hooks"
import { createSale } from "@/services/salesService"
import { updateProductStock } from "@/services/productService"

export default function KatalogPaymentModal({
  open,
  cart,
  total,
  onClose,
  onSuccess,
  guards = [],
}) {
  const { user } = useAuth()

  const items = Object.values(cart)

  const [cashierId, setCashierId] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("Tunai")
  const [loading, setLoading] = useState(false)

  // ======================
  // 🚨 CEK STOK
  // ======================
  const outOfStockItems = useMemo(() => {
    return items.filter((item) => item.qty > item.stock)
  }, [items])

  // ======================
  // 💳 HANDLE PAY
  // ======================
  const handlePay = async () => {
    if (!user?.workspaceId) return
    if (!cashierId) return

    try {
      setLoading(true)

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
      })

      // 2️⃣ Update stok produk
      await Promise.all(
        items.map((item) =>
          updateProductStock(item.product_id, item.stock - item.qty)
        )
      )

      onSuccess()
    } catch (err) {
      console.error("Gagal memproses pembayaran:", err)
      alert("Terjadi kesalahan saat pembayaran")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Bayar Transaksi</DialogTitle>

      <DialogContent>
        {outOfStockItems.length > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <strong>Stok tidak mencukupi</strong>
            <ul style={{ margin: 8, paddingLeft: 20 }}>
              {outOfStockItems.map((item) => (
                <li key={item.product_id}>
                  {item.name} — tersedia {item.stock}, diminta {item.qty}
                </li>
              ))}
            </ul>
          </Alert>
        )}

        {/* ======================
            🧾 TABLE
           ====================== */}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Produk</TableCell>
              <TableCell>Harga</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Subtotal</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {items.map((item) => (
              <TableRow key={item.product_id}>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.priceSell}</TableCell>
                <TableCell>{item.qty}</TableCell>
                <TableCell>
                  {item.qty * item.priceSell}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Typography mt={2} fontWeight={600}>
          Total Bayar: Rp {total.toLocaleString()}
        </Typography>

        {/* ======================
            👮 PENJAGA
           ====================== */}
        <TextField
          id="cashier"
          name="cashier"
          select
          label="Penjaga"
          fullWidth
          margin="dense"
          value={cashierId}
          onChange={(e) => setCashierId(e.target.value)}
        >
          {guards.map((g) => (
            <MenuItem key={g.id} value={g.id}>
              {g.name}
            </MenuItem>
          ))}
        </TextField>

        {/* ======================
            💳 PAYMENT
           ====================== */}
        <TextField
          id="paymentMethod"
          name="paymentMethod"
          select
          label="Metode Pembayaran"
          fullWidth
          margin="dense"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <MenuItem value="Tunai">Tunai</MenuItem>
          <MenuItem value="QRIS">QRIS</MenuItem>
          <MenuItem value="Transfer">Transfer</MenuItem>
        </TextField>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Batal
        </Button>
        <Button
          variant="contained"
          disabled={
            loading ||
            outOfStockItems.length > 0 ||
            !cashierId
          }
          onClick={handlePay}
        >
          {loading ? "Memproses..." : "Bayar"}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
