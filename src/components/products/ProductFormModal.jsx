import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField
} from '@mui/material'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { addProduct, updateProduct } from '@/features/products/productsSlice'
import { generateId } from '@/utils/idGenerator'

const EMPTY_FORM = {
  nama_barang: '',
  harga_asli: '',
  harga_jual: '',
  stok: ''
}

export default function ProductFormModal({ open, data, onClose }) {
  const dispatch = useAppDispatch()
  const products = useAppSelector(state => state.products)

  const [form, setForm] = useState(EMPTY_FORM)

  // 🔥 INIT FORM SAAT MODAL DIBUKA / DATA BERUBAH
  useEffect(() => {
    if (!open) return

    if (data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        nama_barang: data.nama_barang ?? '',
        harga_asli: String(data.harga_asli ?? ''),
        harga_jual: String(data.harga_jual ?? ''),
        stok: String(data.stok ?? '')
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [open, data])

  const handleSubmit = () => {
    if (!form.nama_barang) return alert('Nama wajib diisi')

    const payload = {
      ...form,
      harga_asli: Number(form.harga_asli),
      harga_jual: Number(form.harga_jual),
      stok: Number(form.stok)
    }

    if (data) {
      dispatch(updateProduct({ ...data, ...payload }))
    } else {
      dispatch(addProduct({
        id: generateId('PRD', products),
        tanggal: dayjs().format('YYYY-MM-DD / HH:mm'),
        ...payload
      }))
    }

    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>
        {data ? 'Edit Produk' : 'Tambah Produk'}
      </DialogTitle>

      <DialogContent>
        <TextField
          label="Nama Barang"
          fullWidth
          margin="dense"
          value={form.nama_barang}
          onChange={e =>
            setForm({ ...form, nama_barang: e.target.value })
          }
        />

        <TextField
          label="Harga Asli"
          type="number"
          fullWidth
          margin="dense"
          value={form.harga_asli}
          onChange={e =>
            setForm({ ...form, harga_asli: e.target.value })
          }
        />

        <TextField
          label="Harga Jual"
          type="number"
          fullWidth
          margin="dense"
          value={form.harga_jual}
          onChange={e =>
            setForm({ ...form, harga_jual: e.target.value })
          }
        />

        <TextField
          label="Stok"
          type="number"
          fullWidth
          margin="dense"
          value={form.stok}
          onChange={e =>
            setForm({ ...form, stok: e.target.value })
          }
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Batal</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Simpan
        </Button>
      </DialogActions>
    </Dialog>
  )
}
