import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  TablePagination,
  Typography,
} from "@mui/material";
import { useState, useEffect } from "react";
import SalesDetailModal from "./SalesDetailModal";
import { parseDate, parseHour, calculateSaleSummary } from "@/utils/helper";
import FeedbackModal from "@/components/common/FeedbackModal";
import { findNameData } from "@/utils/helper";

export default function SalesTable({ sales, guards, products }) {
  const [detail, setDetail] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
  });

  useEffect(() => {
    const time = setTimeout(() => {
      const maxPage = Math.max(
        0,
        Math.ceil(sales.length / rowsPerPage) - 1
      )

      setPage((prev) => (prev > maxPage ? 0 : prev))
    }, 300)

    return () => clearTimeout(time)
  }, [sales.length, rowsPerPage])

  const paged = sales.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  if (paged.length !== 0) {
    return (
      <Paper>
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>Tanggal</TableCell>
                <TableCell align="center">Jenis</TableCell>
                <TableCell>Total Harga</TableCell>
                <TableCell>Keuntungan</TableCell>
                <TableCell>Metode Bayar</TableCell>
                <TableCell>Kasir</TableCell>
              </TableRow>
            </TableHead>
  
            <TableBody>
              {paged.map((sale) => {
                const summary = calculateSaleSummary(sale);
                const isProfit = summary.laba >= 0;
  
                return (
                  <TableRow
                    key={sale.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => {
                      setDetail(sale)
                    }}
                  >
                    {/* TANGGAL */}
                    <TableCell>
                      <Typography fontWeight={500}>
                        {parseDate(sale.createdAt)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {parseHour(sale.createdAt)}
                      </Typography>
                    </TableCell>
  
                    {/* JENIS */}
                    <TableCell align="center">
                      <Typography fontWeight={600}>
                        {summary.totalProduk}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Jenis
                      </Typography>
                    </TableCell>
  
                    {/* RINGKASAN HARGA */}
                    <TableCell>
                      <Typography fontWeight={600}>
                        Rp {summary.totalJual.toLocaleString("id-ID")}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Modal: Rp {summary.totalAsli.toLocaleString("id-ID")}
                      </Typography>
                    </TableCell>
  
                    {/* KEUNTUNGAN */}
                    <TableCell>
                      <Typography
                        fontWeight={600}
                        color={isProfit ? "success.main" : "error.main"}
                      >
                        Rp {(summary.laba - sale.discountValue).toLocaleString("id-ID")}
                      </Typography>
                      <Typography variant="caption" color="error.main">
                        Diskon: -Rp {sale.discountValue?.toLocaleString("id-ID")}
                      </Typography>
                    </TableCell>
  
                    {/* METODE BAYAR */}
                    <TableCell>{sale.paymentMethod}</TableCell>
  
                    {/* KASIR */}
                    <TableCell>{findNameData(guards, sale.cashierId, "name") || sale.namePenjaga}</TableCell>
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
          onRowsPerPageChange={(e) => {
            setRowsPerPage(+e.target.value);
            setPage(1);
          }}
        />
  
        <SalesDetailModal
          open={!!detail}
          data={detail}
          products={products}
          guards={guards}
          onClose={() => setDetail(null)}
          setFeedback={setFeedback}
        />
  
        <FeedbackModal
          open={feedback.open}
          status={feedback.status}
          message={feedback.message}
          onClose={() => setFeedback({ ...feedback, open: false })}
        />
      </Paper>
    );
  } else {
    return (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" fontWeight={600}>
          Penjualan belum ditambahkan
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Tidak ada penjualan yang anda cari.
        </Typography>
      </Paper>
    );
  }
}
