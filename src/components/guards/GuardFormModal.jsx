import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { addGuard, updateGuard } from '@/features/guards/guardsSlice'
import { generateId } from '@/utils/idGenerator'

const EMPTY_FORM = {
  nama: '',
  no_hp: ''
}

export default function GuardFormModal({ open, data, onClose }) {
  const dispatch = useAppDispatch()
  const guards = useAppSelector(state => state.guards)

  const [form, setForm] = useState(EMPTY_FORM)

  // 🔥 INIT FORM SAAT MODAL DIBUKA / EDIT
  useEffect(() => {
    if (!open) return

    if (data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        nama: data.nama ?? '',
        no_hp: data.no_hp ?? ''
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [open, data])

  const handleSubmit = () => {
    if (!form.nama) return alert('Nama wajib diisi')

    if (data) {
      // MODE EDIT
      dispatch(updateGuard({
        ...data,
        ...form
      }))
    } else {
      // MODE ADD
      dispatch(addGuard({
        id: generateId('PJG', guards),
        ...form,
        aktif: true
      }))
    }

    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>
        {data ? 'Edit Penjaga' : 'Tambah Penjaga'}
      </DialogTitle>

      <DialogContent>
        <TextField
          label="Nama Penjaga"
          fullWidth
          margin="dense"
          value={form.nama}
          onChange={e =>
            setForm({ ...form, nama: e.target.value })
          }
        />

        <TextField
          label="No HP"
          fullWidth
          margin="dense"
          value={form.no_hp}
          onChange={e =>
            setForm({ ...form, no_hp: e.target.value })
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
