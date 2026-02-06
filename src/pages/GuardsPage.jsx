import { Box, Typography, IconButton, Grid, TextField } from '@mui/material'
import { useState } from 'react'
import GuardsTable from '@/components/guards/GuardsTable'
import GuardFormModal from '@/components/guards/GuardFormModal'
import { Add } from '@mui/icons-material'
import EmptyState from '@/components/common/EmptyState'
import { useEffect, useMemo } from 'react'
import { useAuth } from '@/app/hooks'
import { listenGuards } from '@/services/guardService'

export default function GuardsPage() {
  const { user } = useAuth()

  const [guards, setGuards] = useState([])
  const [loading, setLoading] = useState(true)

  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState("")

  // ======================
  // 🔥 LISTEN FIRESTORE
  // ======================
  useEffect(() => {
    if (!user?.workspaceId) return

    const unsub = listenGuards(user.workspaceId, (data) => {
      setGuards(data)
      setLoading(false)
    })

    return () => unsub()
  }, [user?.workspaceId])

  // ======================
  // 🔍 FILTER
  // ======================
  const filtered = useMemo(() => {
    return guards.filter((g) =>
      g.name?.toLowerCase().includes(search.toLowerCase())
    )
  }, [guards, search])

  const handleAdd = () => {
    setSelected(null)
    setOpen(true)
  }

  const handleEdit = (guard) => {
    setSelected(guard)
    setOpen(true)
  }

  if (guards.length === 0) {
    return (
      <>
        <EmptyState
          title="Tidak ada data penjaga"
          description="Silakan tambahkan data penjaga baru untuk memulai."
          handleAdd={handleAdd}
        />
        <GuardFormModal
          open={open}
          data={selected}
          onClose={() => {
            setOpen(false)
            setSelected(null)
          }}
        />
      </>
    )
  }

  if (!loading) {
    return (
      <Box mb={10}>
        <Typography variant="h5">
          Data Penjaga
        </Typography>

        {/* FILTER & ADD */}
        <Grid p={2} container spacing={2}>
          <Grid item xs={12} md={4} width={200}>
            <TextField
              label="Cari Penjaga"
              fullWidth
              SelectProps={{ native: true }}
              onChange={e => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <IconButton
              color="primary"
              onClick={handleAdd}
              sx={{
                borderRadius: 1, // ⬅️ ini kuncinya
                width: 53,
                height: 53,
                border: '1px solid',
                borderColor: 'primary.main'
              }}
            >
              <Add />
            </IconButton>
          </Grid>
        </Grid>

        <GuardsTable onEdit={handleEdit} filtered={filtered} />

        <GuardFormModal
          open={open}
          data={selected}
          onClose={() => {
            setOpen(false)
            setSelected(null)
          }}
        />
      </Box>
    )
  }
}
