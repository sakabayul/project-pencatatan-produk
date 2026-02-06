import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField
} from '@mui/material'
import { useEffect, useState } from 'react'
import { addGuard, updateGuard } from '@/services/guardService'
import { useAuth } from '@/app/hooks'

const EMPTY_FORM = {
  name: '',
  phone: ''
}

export default function GuardFormModal({ open, data, onClose }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  // ======================
  // 🔥 INIT FORM
  // ======================
  useEffect(() => {
    if (!open) return

    if (data) {
      setForm({
        name: data.name ?? "",
        phone: data.phone ?? "",
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [open, data])

  // ======================
  // 🚀 SUBMIT
  // ======================
  const handleSubmit = async () => {
    if (!form.name) {
      alert("Nama wajib diisi")
      return
    }

    if (!user?.workspaceId) {
      alert("Workspace tidak ditemukan")
      return
    }

    try {
      setLoading(true)

      if (data) {
        // ✏️ EDIT
        await updateGuard(data.id, {
          ...form,
          updatedAt: new Date(),
        })
      } else {
        // ➕ ADD
        await addGuard(user.workspaceId, {
          ...form,
          active: true,
        })
      }

      onClose()
    } catch (err) {
      console.error("Gagal simpan penjaga:", err)
      alert("Gagal menyimpan data")
    } finally {
      setLoading(false)
    }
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
          value={form.name}
          onChange={e =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <TextField
          label="No HP"
          fullWidth
          margin="dense"
          value={form.phone}
          onChange={e =>
            setForm({ ...form, phone: e.target.value })
          }
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Batal</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          {loading ? "Menyimpan..." : "Simpan"}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
