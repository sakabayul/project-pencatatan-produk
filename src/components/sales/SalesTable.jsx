import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  TableContainer,
  TablePagination,
} from "@mui/material"
import DeleteIcon from "@mui/icons-material/Delete"
import InfoIcon from "@mui/icons-material/Info"
import dayjs from "dayjs"
import { useState } from "react"

import SalesDetailModal from "./SalesDetailModal"
import ConfirmDialog from "@/components/common/ConfirmDialog"
import { deleteSaleById } from "@/services/salesService"
import { calculateSaleSummary } from "@/utils/salesHelper"

export default function SalesTable({ sales }) {
  const [detail, setDetail] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const handleDelete = async () => {
    try {
      await deleteSaleById(deleteId)
      setDeleteId(null)
    } catch (err) {
      console.error("Gagal hapus penjualan:", err)
    }
  }

  const paged = sales.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  return (
    <Paper>
      <TableContainer>
        <Table sx={{ minWidth: 1000 }}>
          <TableHead>
            <TableRow>
              <TableCell>Tanggal</TableCell>
              <TableCell align="center">Produk</TableCell>
              <TableCell>Total Harga Asli</TableCell>
              <TableCell>Total Harga Jual</TableCell>
              <TableCell>Laba</TableCell>
              <TableCell>Pembayaran</TableCell>
              <TableCell>Penjaga</TableCell>
              <TableCell align="center">Aksi</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paged.map((sale, index) => {
              const summary = calculateSaleSummary(sale);

              return (
                <TableRow key={index}>
                  <TableCell>
                    {sale.createdAt
                    ? dayjs(sale.createdAt.toDate()).format(
                        "DD/MM/YYYY, HH:mm"
                      )
                    : "-"}
                  </TableCell>
                  <TableCell align="center">{summary.totalProduk}</TableCell>

                  <TableCell>Rp {summary.totalAsli.toLocaleString()}</TableCell>

                  <TableCell>Rp {summary.totalJual.toLocaleString()}</TableCell>

                  <TableCell>Rp {summary.laba.toLocaleString()}</TableCell>

                  <TableCell>{sale.paymentMethod}</TableCell>
                  <TableCell>{sale.namePenjaga}</TableCell>

                  <TableCell align="center">
                    <IconButton color="info" onClick={() => setDetail(sale)}>
                      <InfoIcon />
                    </IconButton>

                    <IconButton
                      color="error"
                      onClick={() => setDeleteId(sale.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={sales.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={e => {
          setRowsPerPage(+e.target.value)
          setPage(0)
        }}
      />

      <SalesDetailModal
        open={!!detail}
        data={detail}
        onClose={() => setDetail(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Penjualan"
        description={`Hapus penjualan ${sales.find((s) => s.id === deleteId)?.tanggal}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </Paper>
  );
}
