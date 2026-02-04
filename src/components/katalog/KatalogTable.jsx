import {
  Table, TableBody, TableCell, TableHead,
  TableRow, Paper, TablePagination, Button,
  Box, TextField, Typography, Tooltip,
  TableContainer
} from "@mui/material";
import { useState } from "react";
import { useAppDispatch } from "@/app/hooks";
import { deleteProduct } from "@/features/products/productsSlice";
import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";

export default function KatalogTable({ filtered, cart, setCart, addToCart, updateQty }) {
  const dispatch = useAppDispatch();

  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  return (
    <Paper>
      <TableContainer>
        <Table sx={{ minWidth: 550 }}>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  width: {
                    xs: 110, // mobile
                    md: 300, // desktop
                  },
                }}
              >
                Nama Barang
              </TableCell>
              <TableCell
                sx={{
                  width: {
                    xs: 150, // mobile
                    md: 300, // desktop
                  },
                }}
              >
                Harga Jual
              </TableCell>
              <TableCell align="center">Stok</TableCell>
              <TableCell
                sx={{
                  width: {
                    xs: 180, // mobile
                    md: 300, // desktop
                  },
                }}
                align="center"
              >
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((p) => {
              const cartItem = cart[p.id];

              return (
                <TableRow key={p.id}>
                  <TableCell>{p.nama_barang}</TableCell>

                  <TableCell>
                    <TextField
                      type="number"
                      size="small"
                      value={cartItem?.harga_jual ?? p.harga_jual}
                      onChange={(e) =>
                        setCart((prev) => ({
                          ...prev,
                          [p.id]: {
                            ...(prev[p.id] || {
                              product_id: p.id,
                              nama_barang: p.nama_barang,
                              harga_asli: p.harga_asli,
                              stok: p.stok,
                              qty: 1,
                            }),
                            harga_jual: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </TableCell>

                  <TableCell align="center">{p.stok}</TableCell>

                  <TableCell align="center">
                    {!cartItem ? (
                      <Button
                        variant="contained"
                        onClick={() => addToCart(p)}
                        disabled={p.stok === 0}
                        sx={{py:"11px"}}
                      >
                        {p.stok === 0 ? "Stok Habis" : "Tambah"}
                      </Button>
                    ) : (
                      <>
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <Button
                            size="small"
                            sx={{fontSize: "20px"}}
                            onClick={() => updateQty(p.id, cartItem.qty - 1)}
                          >
                            -
                          </Button>

                          <Typography minWidth={20} textAlign="center">
                            {cartItem.qty}
                          </Typography>

                          <Tooltip
                            title={
                              cartItem.qty >= p.stok ? "Stok tidak mencukupi" : ""
                            }
                          >
                            <span>
                              <Button
                                size="small"
                                sx={{fontSize: "20px"}}
                                disabled={cartItem.qty >= p.stok}
                                onClick={() => updateQty(p.id, cartItem.qty + 1)}
                              >
                                +
                              </Button>
                            </span>
                          </Tooltip>
                        </Box>
                        {cartItem.qty >= p.stok && (
                          <Typography variant="caption" color="warning.main">
                            ⚠ Stok tinggal {p.stok}. Silakan restok.
                          </Typography>
                        )}
                      </>
                    )}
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

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Produk"
        description={`Hapus produk ${filtered.find((p) => p.id === deleteId)?.nama_barang}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          dispatch(deleteProduct(deleteId));
          setDeleteId(null);
        }}
      />
    </Paper>
  );
}
