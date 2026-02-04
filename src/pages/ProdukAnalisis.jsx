import { useState } from "react";
import {
  Grid,
  Paper,
  Box,
  Button,
  ButtonGroup,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";

import { useAppSelector } from "@/app/hooks";

import {
  filterSalesByRange,
  calculateDailyRevenue,
  calculateDailyTransactions,
  calculateRevenueLast48Hours,
  calculateTransactionsPerHour,
  calculateBestSellerProducts,
  getLatestProducts,
} from "@/utils/calculation";

import TrendLineChart from "@/components/charts/TrendLineChart";
import HourBarChart from "@/components/charts/HourBarChart";
import BestSellerTable from "@/components/analisis/BestSellerTable";
import LatestProductTable from "@/components/analisis/LatestProductTable";
import EmptyState from "@/components/common/EmptyState";

const ProdukAnalisis = () => {
  const sales = useAppSelector((state) => state.sales);
  const products = useAppSelector((state) => state.products);

  const [range, setRange] = useState(28);
  const [mode, setMode] = useState("revenue");

  const filteredSales = filterSalesByRange(sales, range);

  const lineData =
    mode === "revenue"
      ? calculateDailyRevenue(filteredSales)
      : calculateDailyTransactions(filteredSales);

  const revenue48h = calculateRevenueLast48Hours(sales);
  const hourlyData = calculateTransactionsPerHour(sales);

  const bestSeller = calculateBestSellerProducts(filteredSales, products);
  const latestProducts = getLatestProducts(products);

  if (sales.length === 0) {
    return (
      <EmptyState
        title="Data Analisis Kosong"
        description="Belum ada data penjualan atau produk yang bisa ditampilkan"
      />
    );
  }

  return (
    <Box
      sx={{
        width: "100%", // ⬅️ JANGAN 100vw
        px: 2,
      }}
    >
      <Typography variant="h5" mb={2} color="white">
        Produk Analisis
      </Typography>

      {/* ================= BARIS 1 ================= */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        {/* KIRI — 60% */}
        <Box sx={{ flex: 7, display: "flex" }}>
          <Paper
            sx={{
              p: 2,
              flex: 1,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <Box display="flex" justifyContent="space-between" mb={2}>
              <ButtonGroup size="small">
                <Button
                  variant={mode === "revenue" ? "contained" : "outlined"}
                  onClick={() => setMode("revenue")}
                >
                  Pendapatan
                </Button>
                <Button
                  variant={mode === "transaction" ? "contained" : "outlined"}
                  onClick={() => setMode("transaction")}
                >
                  Transaksi
                </Button>
              </ButtonGroup>

              <Select
                size="small"
                value={range}
                onChange={(e) => setRange(e.target.value)}
              >
                <MenuItem value={7}>7 Hari</MenuItem>
                <MenuItem value={28}>28 Hari</MenuItem>
                <MenuItem value={90}>90 Hari</MenuItem>
                <MenuItem value={365}>365 Hari</MenuItem>
                <MenuItem value="all">Semua</MenuItem>
              </Select>
            </Box>

            {/* Chart */}
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <TrendLineChart
                title={
                  mode === "revenue" ? "Total Pendapatan" : "Total Transaksi"
                }
                data={lineData}
                yLabel={mode === "revenue" ? "Rp" : "Jumlah"}
              />
            </Box>
          </Paper>
        </Box>

        {/* KANAN — 40% */}
        <Box sx={{ flex: 5, display: "flex", flexDirection: "column" }}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2">
              Total Pendapatan - 48 Jam Terakhir
            </Typography>
            <Typography variant="h6">
              Rp {revenue48h.toLocaleString()}
            </Typography>
          </Paper>

          <Paper sx={{ p: 2, flexGrow: 1, minHeight: 0 }}>
            <HourBarChart data={hourlyData} />
          </Paper>
        </Box>
      </Box>

      {/* ================= BARIS 2 ================= */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mt: 2,
          mb: { xs: 10, md: 0 },
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box sx={{ flex: 7 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" mb={1}>
              Produk Terlaris
            </Typography>
            <BestSellerTable data={bestSeller} />
          </Paper>
        </Box>

        <Box sx={{ flex: 5 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" mb={1}>
              Produk Terbaru
            </Typography>
            <LatestProductTable data={latestProducts} />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default ProdukAnalisis;
