import {
  Paper, Table, TableBody, TableCell,
  TableHead, TableRow, IconButton,
  TableContainer, TablePagination,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import InfoIcon from "@mui/icons-material/Info";
import { useState } from "react";
import { useAppDispatch } from "@/app/hooks";
import { deleteSale } from "@/features/sales/salesSlice";
import { calculateSaleSummary } from "@/utils/salesHelper";
import SalesDetailModal from "./SalesDetailModal";
import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";

export default function SalesTable({ sales }) {
  const dispatch = useAppDispatch();

  const [deleteId, setDeleteId] = useState(null)
  const [detail, setDetail] = useState(null);
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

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
            {sales.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((sale) => {
              const summary = calculateSaleSummary(sale);

              return (
                <TableRow key={sale.id}>
                  <TableCell>{sale.tanggal}</TableCell>
                  <TableCell align="center">{summary.totalProduk}</TableCell>

                  <TableCell>Rp {summary.totalAsli.toLocaleString()}</TableCell>

                  <TableCell>Rp {summary.totalJual.toLocaleString()}</TableCell>

                  <TableCell>Rp {summary.laba.toLocaleString()}</TableCell>

                  <TableCell>{sale.pembayaran}</TableCell>
                  <TableCell>{sale.penjaga_nama}</TableCell>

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

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Penjualan"
        description={`Hapus penjualan ${sales.find((s) => s.id === deleteId)?.tanggal}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          dispatch(deleteSale(deleteId));
          setDeleteId(null);
        }}
      />
    </Paper>
  );
}
