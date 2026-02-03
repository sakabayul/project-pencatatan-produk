import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, Table, TableBody,
  TableCell, TableHead, TableRow,
  TextField, MenuItem, Typography
} from '@mui/material'
import dayjs from 'dayjs'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { addSale } from '@/features/sales/salesSlice'
import { generateId } from '@/utils/idGenerator'
import { useState } from 'react'
import { reduceStock } from '@/features/products/productsSlice'

export default function KatalogPaymentModal({
  open, cart, total, onClose, onSuccess
}) {
  const dispatch = useAppDispatch()
  const guards = useAppSelector(state => state.guards)
  const sales = useAppSelector(state => state.sales)

  const items = Object.values(cart)

  const [penjaga, setPenjaga] = useState('')
  const [pembayaran, setPembayaran] = useState('Tunai')

  const handlePay = () => {
    // 1️⃣ Simpan penjualan
    dispatch(addSale({
      id: generateId('PSO', sales),
      tanggal: dayjs().format('YYYY-MM-DD / HH:mm'),
      items: items.map(i => ({
        ...i,
        subtotal: i.qty * i.harga_jual
      })),
      total,
      pembayaran,
      penjaga_id: penjaga.id,
      penjaga_nama: penjaga.nama
    }))

    // 2️⃣ Kurangi stok produk
    items.forEach(item => {
      dispatch(reduceStock({
        product_id: item.product_id,
        qty: item.qty
      }))
    })

    onSuccess()
  }

  const outOfStockItems = items.filter(
    item => item.qty > item.stok
  )

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Bayar Transaksi</DialogTitle>

      <DialogContent>
        {outOfStockItems.length > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <strong>Stok tidak mencukupi</strong>
            <ul style={{ margin: 8, paddingLeft: 20 }}>
              {outOfStockItems.map(item => (
                <li key={item.product_id}>
                  {item.nama_barang} —
                  tersedia {item.stok}, diminta {item.qty}
                </li>
              ))}
            </ul>
            Silakan kurangi jumlah atau lakukan stok ulang.
          </Alert>
        )}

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
            {items.map(item => (
              <TableRow key={item.product_id}>
                <TableCell>{item.nama_barang}</TableCell>
                <TableCell>{item.harga_jual}</TableCell>
                <TableCell>{item.qty}</TableCell>
                <TableCell>
                  {item.qty * item.harga_jual}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Typography mt={2} fontWeight={600}>
          Total Bayar: Rp {total.toLocaleString()}
        </Typography>

        <TextField
          select
          label="Penjaga"
          fullWidth
          margin="dense"
          value={penjaga.id || ''}
          onChange={e =>
            setPenjaga(
              guards.find(g => g.id === e.target.value)
            )
          }
        >
          {guards.map(g => (
            <MenuItem key={g.id} value={g.id}>
              {g.nama}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Metode Pembayaran"
          fullWidth
          margin="dense"
          value={pembayaran}
          onChange={e => setPembayaran(e.target.value)}
        >
          <MenuItem value="Tunai">Tunai</MenuItem>
          <MenuItem value="QRIS">QRIS</MenuItem>
          <MenuItem value="Transfer">Transfer</MenuItem>
        </TextField>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Batal</Button>
        <Button
          variant="contained"
          disabled={outOfStockItems.length > 0 || !penjaga}
          onClick={handlePay}
        >
          Bayar
        </Button>
      </DialogActions>
    </Dialog>
  )
}
