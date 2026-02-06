import {
  Table, TableBody, TableCell, TableHead,
  TableRow, Paper, TablePagination, Button,
  Box, TextField, Typography, Tooltip,
  TableContainer
} from "@mui/material";
import { useState } from "react";
import { useAppDispatch } from "@/app/hooks";
import { deleteProduct } from "@/features/products/productsSlice";
import ConfirmDialog from "@/components/common/ConfirmDialog";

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
                  <TableCell>{p.name}</TableCell>

                  <TableCell>
                    <TextField
                      type="number"
                      size="small"
                      value={cartItem?.priceSell ?? p.priceSell}
                      onChange={(e) =>
                        setCart((prev) => ({
                          ...prev,
                          [p.id]: {
                            ...(prev[p.id] || {
                              product_id: p.id,
                              name: p.name,
                              priceBuy: p.priceBuy,
                              stock: p.stock,
                              qty: 1,
                            }),
                            priceSell: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </TableCell>

                  <TableCell align="center">{p.stock}</TableCell>

                  <TableCell align="center">
                    {!cartItem ? (
                      <Button
                        variant="contained"
                        onClick={() => addToCart(p)}
                        disabled={p.stock === 0}
                        sx={{py:"11px"}}
                      >
                        {p.stock === 0 ? "Stok Habis" : "Tambah"}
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
                              cartItem.qty >= p.stock ? "Stok tidak mencukupi" : ""
                            }
                          >
                            <span>
                              <Button
                                size="small"
                                sx={{fontSize: "20px"}}
                                disabled={cartItem.qty >= p.stock}
                                onClick={() => updateQty(p.id, cartItem.qty + 1)}
                              >
                                +
                              </Button>
                            </span>
                          </Tooltip>
                        </Box>
                        {cartItem.qty >= p.stock && (
                          <Typography variant="caption" color="warning.main">
                            ⚠ Stok tinggal {p.stock}. Silakan restok.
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

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Produk"
        description={`Hapus produk ${filtered.find((p) => p.id === deleteId)?.name}?`}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          dispatch(deleteProduct(deleteId));
          setDeleteId(null);
        }}
      />
    </Paper>
  );
}
