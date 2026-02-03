import {
  Table, TableBody, TableCell, TableHead, TableRow,
  Paper, IconButton, TablePagination, TableContainer
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'
import { useState } from 'react'
import { useAppDispatch } from '@/app/hooks'
import { deleteProduct } from '@/features/products/productsSlice'
import DeleteConfirmDialog from '@/components/common/DeleteConfirmDialog'

export default function ProductsTable({ onEdit, filtered }) {
  const dispatch = useAppDispatch()

  const [deleteId, setDeleteId] = useState(null)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  
  return (
    <Paper>
      <TableContainer>
        <Table sx={{ minWidth: 500 }}>
          <TableHead>
            <TableRow>
              <TableCell>Nama</TableCell>
              <TableCell>Harga Asli</TableCell>
              <TableCell>Harga Jual</TableCell>
              <TableCell align="center">Stok</TableCell>
              <TableCell align="center">Aksi</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map(p => (
                <TableRow
                  key={p.id}
                  sx={{
                    backgroundColor:
                      p.stok === 0 ? '#ffebee'
                      : p.stok < 5 ? '#fffde7'
                      : 'inherit'
                  }}
                >
                  <TableCell>{p.nama_barang}</TableCell>
                  <TableCell>{p.harga_asli}</TableCell>
                  <TableCell>{p.harga_jual}</TableCell>
                  <TableCell align="center">{p.stok}</TableCell>
                  <TableCell align="center">
                    <IconButton color="primary" onClick={() => onEdit(p)}>
                      <Edit />
                    </IconButton>

                    <IconButton color="error" onClick={() => setDeleteId(p.id)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={e => {
          setRowsPerPage(+e.target.value)
          setPage(0)
        }}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Produk"
        description={`Hapus produk ${filtered.find(p => p.id === deleteId)?.nama_barang}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          dispatch(deleteProduct(deleteId))
          setDeleteId(null)
        }}
      />
    </Paper>
  )
}
