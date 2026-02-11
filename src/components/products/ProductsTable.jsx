import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TableContainer,
  Typography,
  Chip,
  Box,
} from "@mui/material";
import { useState, useEffect } from "react";
import { deleteProduct } from "@/services/productService";
import ConfirmDialog from "@/components/common/ConfirmDialog";

export default function ProductsTable({
  onEdit,
  filtered,
  setFeedback,
  openConfirm,
  setOpenConfirm,
  onClose,
  selected,
}) {
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const dataSelected = selected || [];

  useEffect(() => {
    const time = setTimeout(() => {
      const maxPage = Math.max(0, Math.ceil(filtered.length / rowsPerPage) - 1);

      setPage((prev) => (prev > maxPage ? 0 : prev));
    }, 300);

    return () => clearTimeout(time);
  }, [filtered.length, rowsPerPage]);

  const paged = filtered.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const getStockStatus = (stock) => {
    if (stock === 0) return { label: "Habis", color: "error" };
    if (stock < 5) return { label: "Hampir Habis", color: "warning" };
    return { label: "Aman", color: "success" };
  };

  if (filtered.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" fontWeight={600}>
          Belum ada produk
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Tambahkan produk pertama Anda untuk mulai mencatat penjualan.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ borderRadius: 3 }}>
      <TableContainer>
        <Table sx={{ minWidth: 370 }}>
          <TableHead>
            <TableRow>
              <TableCell>Produk</TableCell>
              <TableCell>Harga</TableCell>
              <TableCell align="center">Stok</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paged.map((p) => {
              const stockStatus = getStockStatus(p.stock);

              return (
                <TableRow
                  key={p.id}
                  hover
                  onClick={() => {
                    onEdit(p);
                    setDeleteId(p.id);
                  }}
                  sx={{
                    cursor: "pointer",
                    transition: "0.2s",
                    "&:hover": {
                      backgroundColor: "#f9fafb",
                    },
                  }}
                >
                  {/* Nama Produk */}
                  <TableCell>
                    <Typography fontWeight={600}>{p.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Klik untuk Edit / Hapus
                    </Typography>
                  </TableCell>

                  {/* Harga */}
                  <TableCell>
                    <Typography fontWeight={700}>
                      Rp {p.priceSell.toLocaleString("id-ID")}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Modal: Rp {p.priceBuy.toLocaleString("id-ID")}
                    </Typography>
                  </TableCell>

                  {/* Stok */}
                  <TableCell align="center">
                    <Box
                      display="flex"
                      flexDirection="column"
                      alignItems="center"
                      gap={0.5}
                    >
                      <Typography fontWeight={600}>{p.stock}</Typography>
                      <Chip
                        label={stockStatus.label}
                        color={stockStatus.color}
                        size="small"
                      />
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(+e.target.value);
          setPage(0);
        }}
      />

      <ConfirmDialog
        open={Boolean(openConfirm)}
        title={`Hapus produk "${dataSelected.name}"?`}
        description="Produk yang dihapus tidak dapat dikembalikan."
        confirmText="Ya, Hapus"
        dangerNote="Pastikan produk ini sudah tidak digunakan dalam transaksi."
        onCancel={() => setOpenConfirm(false)}
        onConfirm={async () => {
          try {
            await deleteProduct(deleteId);
            setOpenConfirm(false);
            onClose();

            setFeedback({
              open: true,
              status: "success",
              title: "Produk berhasil dihapus",
              message: "Data produk telah berhasil dihapus dari sistem.",
            });
          } catch (error) {
            console.error(error);
            setFeedback({
              open: true,
              status: "error",
              title: "Gagal menghapus produk",
              message: "Terjadi kesalahan saat menghapus data.",
            });
          }
        }}
      />
    </Paper>
  );
}
