import {
  Table, TableBody, TableCell, TableHead,
  TableRow, Paper, IconButton
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'
import { useState } from 'react'
import { deleteGuard } from '@/services/guardService'
import ConfirmDialog from '@/components/common/ConfirmDialog'

export default function GuardsTable({ onEdit, filtered }) {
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
              <TableCell>{g.name}</TableCell>
              <TableCell>{g.phone}</TableCell>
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

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Penjaga"
        description={`Hapus penjaga ${filtered.find(g => g.id === deleteId)?.name}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          deleteGuard(deleteId)
          setDeleteId(null)
        }}
      />
    </Paper>
  )
}
