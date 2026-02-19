import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Typography,
  Box,
  Divider,
  Button,
  Chip,
  useTheme,
  useMediaQuery
} from "@mui/material";
import { useState } from "react";
import { parseDateHour } from "@/utils/helper";
import { deleteSaleById } from "@/services/salesService";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { findNameData } from "@/utils/helper";

export default function SalesDetailModal({
  open,
  data,
  products,
  guards,
  onClose,
  setFeedback,
}) {
  const [openConfirm, setOpenConfirm] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  if (!data) return null;

  const totals = data.items.reduce(
    (acc, item) => {
      const subtotal = item.priceSell * item.qty;
      const modal = item.priceBuy * item.qty;
      const laba = subtotal - modal;

      acc.totalItem += item.qty;
      acc.totalModal += modal;
      acc.totalLaba += laba;

      return acc;
    },
    {
      totalItem: 0,
      totalModal: 0,
      totalJual: data.total || 0,
      totalLaba: 0,
    },
  );

  const isProfit = totals.totalLaba >= 0;

  const handleDelete = async () => {
    try {
      await deleteSaleById(data.id);
      onClose()
      setFeedback({
        open: true,
        status: "success",
        message: "Data berhasil dihapus!",
      });
    } catch (err) {
      setFeedback({
        open: true,
        status: "error",
        message: `Gagal menghapus data!`,
      });
      console.error(err);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" fullScreen={isMobile}>
        {/* ================= HEADER ================= */}
        <DialogTitle>
          <Typography variant="h6" fontWeight={600} component="div">
            Detail Penjualan
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {parseDateHour(data.createdAt)}
          </Typography>
        </DialogTitle>

        <DialogContent>
          {/* ================= INFO TRANSAKSI ================= */}
          <Box display="flex" flexWrap="wrap" gap={2} mb={2}>
            <Chip label={`Pembayaran: ${data.paymentMethod}`} />
            <Chip label={`Penjaga: ${findNameData(guards, data.cashierId, "name") || data.namePenjaga}`} />
            <Chip label={`Total Item: ${totals.totalItem}`} />
          </Box>

          {/* ================= SUMMARY ================= */}
          <Box
            display="grid"
            gridTemplateColumns="repeat(auto-fit, minmax(120px, 1fr))"
            gap={1}
            mb={3}
          >
            <SummaryBox2
              label="Total Harga"
              value1={totals.totalJual}
              value2={data.discountValue}
            />
            <SummaryBox
              label="Total Modal"
              value={totals.totalModal}
            />
            <SummaryBox
              label="Total Tagihan"
              value={data.finalTotal}
            />
            <SummaryBox
              label="Total Laba"
              value={(totals.totalLaba - data.discountValue) || 0}
              color={isProfit ? "success.main" : "error.main"}
            />
          </Box>

          <Divider sx={{ mb: 2 }} />

          {/* ================= TABLE PRODUK ================= */}
          <TableContainer>
            <Table sx={{ minWidth: 370 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Produk</TableCell>
                  <TableCell>Harga</TableCell>
                  <TableCell align="center">Qty</TableCell>
                  <TableCell align="right">Subtotal</TableCell>
                  {/* <TableCell align="right">Laba</TableCell> */}
                </TableRow>
              </TableHead>

              <TableBody>
                {data.items.map((item, index) => {
                  // const laba = (item.priceSell - item.priceBuy) * item.qty;

                  return (
                    <TableRow key={index}>
                      <TableCell>{findNameData(products, item.productId, "name") || item.name}</TableCell>
                      <TableCell>
                        <Typography fontWeight={600}>
                          Rp {item.priceSell.toLocaleString("id-ID")}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Modal: Rp {item.priceBuy.toLocaleString("id-ID")}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">{item.qty}</TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={600}>
                          Rp {(item.priceSell * item.qty).toLocaleString("id-ID")}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Modal: Rp {(item.priceBuy * item.qty).toLocaleString("id-ID")}
                        </Typography>
                      </TableCell>
                      {/* <TableCell
                        align="right"
                        sx={{
                          color: laba >= 0 ? "success.main" : "error.main",
                          fontWeight: 600,
                        }}
                      >
                        <Typography fontWeight={600}>
                          Rp {laba.toLocaleString()}
                        </Typography>
                      </TableCell> */}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        {/* ================= ACTION ================= */}
        <DialogActions sx={{ display:"flex", justifyContent: "space-between", p: "20px" }}>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setOpenConfirm(true);
            }}
          >
            Hapus
          </Button>

          <Button onClick={onClose} variant="contained">
            Tutup
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(openConfirm)}
        title={`Hapus Data Penjualan: ${parseDateHour(data.createdAt)}?`}
        description="Data penjualan yang dihapus tidak akan bisa dikembalikan."
        confirmText="Ya, Hapus"
        dangerNote="Pastikan data Penjualan ini sudah benar-benar tidak diperlukan."
        onCancel={() => setOpenConfirm(false)}
        onConfirm={() => {
          handleDelete();
          setOpenConfirm(false);
        }}
      />
    </>
  );
}

/* ================= KOMPONEN KECIL ================= */
function SummaryBox({ label, value, color = "text.primary" }) {
  return (
    <Box p={2} borderRadius={2} bgcolor="grey.100">
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h7" fontWeight={600} sx={{ color }} component="div">
        Rp {value?.toLocaleString() || 0}
      </Typography>
    </Box>
  );
}
function SummaryBox2({ label, value1, value2, color = "text.primary" }) {
  return (
    <Box p={2} borderRadius={2} bgcolor="grey.100">
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h7" fontWeight={600} sx={{ color }} component="div">
        Rp {(value1).toLocaleString() || 0}
      </Typography>

      <Typography variant="caption" color="error.main">
        {label==="Total Harga"? "Diskon" : "Modal"}: -Rp {(value2)?.toLocaleString() || 0}
      </Typography>
    </Box>
  );
}
