import {
  Table, TableBody, TableCell, TableHead,
  TableRow, Paper, IconButton
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'
import { useState } from 'react'
import { useAppDispatch } from '@/app/hooks'
import { deleteGuard } from '@/features/guards/guardsSlice'
import DeleteConfirmDialog from '@/components/common/DeleteConfirmDialog'

export default function GuardsTable({ onEdit, filtered }) {
  const dispatch = useAppDispatch()
  
  const [deleteId, setDeleteId] = useState(null)

  return (
    <Paper>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nama</TableCell>
            <TableCell>No HP</TableCell>
            <TableCell align="center">Aksi</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {filtered.map(g => (
            <TableRow key={g.id}>
              <TableCell>{g.nama}</TableCell>
              <TableCell>{g.no_hp}</TableCell>
              <TableCell align="center">
                <IconButton color="primary" onClick={() => onEdit(g)}>
                  <Edit />
                </IconButton>

                <IconButton color="error" onClick={() => setDeleteId(g.id)}>
                  <Delete />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Penjaga"
        description={`Hapus penjaga ${filtered.find(g => g.id === deleteId)?.nama}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          dispatch(deleteGuard(deleteId))
          setDeleteId(null)
        }}
      />
    </Paper>
  )
}
