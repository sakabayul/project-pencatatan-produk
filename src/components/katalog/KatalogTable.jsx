import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Button,
  Box,
  Typography,
  TableContainer,
} from "@mui/material";
import { useState, useEffect, Fragment } from "react";

export default function KatalogTable({ filtered, cart, addToCart, updateQty }) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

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

  if (paged.length !== 0) {
    return (
      <Paper elevation={2}>
        <TableContainer>
          <Table sx={{ minWidth: 350 }}>
            <TableHead>
              <TableRow>
                <TableCell>Produk</TableCell>
                <TableCell>Harga</TableCell>
                <TableCell align="center">Stok</TableCell>
              </TableRow>
            </TableHead>
  
            <TableBody>
              {paged.map((p) => {
                const cartItem = cart[p.id];
                const isActive = Boolean(cartItem);
  
                return (
                  <Fragment key={p.id}>
                    {/* ROW UTAMA (CLICKABLE) */}
                    <TableRow
                      key={p.id}
                      hover
                      onClick={() => {
                        if (!cartItem) addToCart(p);
                      }}
                      sx={{
                        cursor: "pointer",
                        bgcolor: isActive ? "action.selected" : "inherit",
                        "&:hover": {
                          bgcolor: "action.hover",
                        },
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight={600}>{p.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {p.stock === 0
                            ? "Stok habis"
                            : "Klik untuk tambah ke keranjang"}
                        </Typography>
                      </TableCell>
  
                      <TableCell>
                        <Box>
                          <Typography fontWeight={600}>
                            Rp {p.priceSell.toLocaleString("id-ID")}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Modal: Rp {p.priceBuy.toLocaleString("id-ID")}
                          </Typography>
                        </Box>
                      </TableCell>
  
                      <TableCell align="center">{p.stock}</TableCell>
                    </TableRow>
  
                    {/* ROW DETAIL CART (MUNCUL DI BAWAH) */}
                    {isActive && (
                      <TableRow>
                        <TableCell colSpan={4}>
                          <Box
                            display="flex"
                            alignItems="center"
                            justifyContent="space-between"
                            px={1}
                            py={1}
                            sx={{
                              bgcolor: "grey.50",
                              borderRadius: 1,
                            }}
                          >
                            <Box display="flex" alignItems="center" gap={1}>
                              <Button
                                size="small"
                                onClick={() => updateQty(p.id, cartItem.qty - 1)}
                              >
                                −
                              </Button>
  
                              <Typography minWidth={24} textAlign="center">
                                {cartItem.qty}
                              </Typography>
  
                              <Button
                                size="small"
                                disabled={cartItem.qty >= p.stock}
                                onClick={() => updateQty(p.id, cartItem.qty + 1)}
                              >
                                +
                              </Button>
                            </Box>
                            <Typography variant="body2">
                              Jumlah di keranjang
                            </Typography>
                          </Box>
  
                          {cartItem.qty >= p.stock && (
                            <Typography
                              variant="caption"
                              color="warning.main"
                              mt={0.5}
                              display="block"
                            >
                              ⚠ Stok tinggal {p.stock}. Silakan restok.
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
  
        {/* ======================
            📄 PAGINATION
        ====================== */}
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
      </Paper>
    );
  } else {
    return (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" fontWeight={600}>
          Produk belum ditambahkan
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Tidak ada produk yang anda cari.
        </Typography>
      </Paper>
    );
  }
}
