import { useEffect, useMemo, useState } from "react";
import {
  Paper,
  Box,
  Button,
  ButtonGroup,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";

import { useAuth } from "@/app/hooks";
import { listenSales } from "@/services/salesService";
import { listenProducts } from "@/services/productService";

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
import AnimatedLoading from "@/components/common/AnimatedLoading";

// =======================
// 🧠 SUMMARY HELPER
// =======================
const calculateSummary = (sales, products) => {
  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);
  const totalTransactions = sales.length;

  const totalItemsSold = sales.reduce((acc, s) => {
    return acc + s.items.reduce((a, i) => a + i.qty, 0);
  }, 0);

  return {
    totalRevenue,
    totalTransactions,
    totalItemsSold,
    totalProducts: products.length,
  };
};

const ProductsAnalisisPage = () => {
  const { user } = useAuth();

  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [productsLoaded, setProductsLoaded] = useState(false);

  const [range, setRange] = useState(28);
  const [mode, setMode] = useState("revenue");

  // ================= LISTEN DATA =================
  useEffect(() => {
    if (!user?.workspaceId) return;
    
    return listenSales(user.workspaceId, (data) => {
      setSales(data);
      setSalesLoaded(true);
    });
  }, [user?.workspaceId]);

  useEffect(() => {
    if (!user?.workspaceId) return;
    return listenProducts(user.workspaceId, (data) => {
      setProducts(data);
      setProductsLoaded(true);
    });
  }, [user?.workspaceId]);

  // ================= CALC =================
  const filteredSales = useMemo(
    () => filterSalesByRange(sales, range),
    [sales, range],
  );

  const summary = useMemo(
    () => calculateSummary(filteredSales, products),
    [filteredSales, products],
  );

  const lineData = useMemo(() => {
    return mode === "revenue"
      ? calculateDailyRevenue(filteredSales)
      : calculateDailyTransactions(filteredSales);
  }, [filteredSales, mode]);

  const revenue48h = useMemo(() => calculateRevenueLast48Hours(sales), [sales]);
  const hourlyData = useMemo(
    () => calculateTransactionsPerHour(sales),
    [sales],
  );

  const bestSeller = useMemo(
    () => calculateBestSellerProducts(filteredSales, products),
    [filteredSales, products],
  );

  const latestProducts = useMemo(() => getLatestProducts(products), [products]);

  // ================= LOADING =================
  if (!(salesLoaded && productsLoaded)) {
    return <AnimatedLoading text="Menyiapkan analisis penjualan..." />;
  }

  if (sales.length === 0) {
    return (
      <EmptyState
        title="Belum Ada Penjualan"
        description="Mulai lakukan transaksi agar laporan penjualan muncul di halaman ini."
      />
    );
  }

  return (
    <Box>
      {/* ================= HEADER ================= */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={600}>
            Dashboard Analisis Produk
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Lihat performa penjualan dan produk secara ringkas & mudah dipahami.
          </Typography>
        </Box>

        <Select
          size="small"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <MenuItem value={7}>7 Hari</MenuItem>
          <MenuItem value={28}>28 Hari</MenuItem>
          <MenuItem value={90}>3 Bulan</MenuItem>
          <MenuItem value={365}>1 Tahun</MenuItem>
          <MenuItem value="all">Semua</MenuItem>
        </Select>
      </Box>

      {/* ================= KPI CARDS ================= */}
      <Box display="flex" flexWrap="wrap" gap={2} mb={2}>
        <Paper
          sx={{
            p: 2,
            flex: {
              xs: "1 1 calc(50% - 8px)", // 👉 2 per baris di mobile
              sm: "1 1 calc(50% - 8px)", // tetap 2 di tablet kecil
              md: "1 1 calc(25% - 12px)", // 👉 4 per baris di desktop
            },
          }}
        >
          <Typography variant="body2">Total Pendapatan</Typography>
          <Typography variant="h6" fontWeight={600}>
            Rp {summary.totalRevenue.toLocaleString()}
          </Typography>
        </Paper>

        <Paper
          sx={{
            p: 2,
            flex: {
              xs: "1 1 calc(50% - 8px)",
              sm: "1 1 calc(50% - 8px)",
              md: "1 1 calc(25% - 12px)",
            },
          }}
        >
          <Typography variant="body2">Jumlah Transaksi</Typography>
          <Typography variant="h6" fontWeight={600}>
            {summary.totalTransactions}
          </Typography>
        </Paper>

        <Paper
          sx={{
            p: 2,
            flex: {
              xs: "1 1 calc(50% - 8px)",
              sm: "1 1 calc(50% - 8px)",
              md: "1 1 calc(25% - 12px)",
            },
          }}
        >
          <Typography variant="body2">Produk Terjual</Typography>
          <Typography variant="h6" fontWeight={600}>
            {summary.totalItemsSold}
          </Typography>
        </Paper>

        <Paper
          sx={{
            p: 2,
            flex: {
              xs: "1 1 calc(50% - 8px)",
              sm: "1 1 calc(50% - 8px)",
              md: "1 1 calc(25% - 12px)",
            },
          }}
        >
          <Typography variant="body2">Produk Terdaftar</Typography>
          <Typography variant="h6" fontWeight={600}>
            {summary.totalProducts}
          </Typography>
        </Paper>
      </Box>

      {/* ================= CHART AREA ================= */}
      <Box display="flex" flexDirection={{ xs: "column", md: "row" }} gap={2}>
        {/* LEFT */}
        <Box flex={7} display="flex">
          <Paper sx={{ p: 2, flex: 1 }}>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography fontWeight={600}>Tren Penjualan</Typography>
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
            </Box>

            <TrendLineChart
              title={
                mode === "revenue" ? "Grafik Pendapatan" : "Grafik Transaksi"
              }
              data={lineData}
            />
          </Paper>
        </Box>

        {/* RIGHT */}
        <Box flex={5} display="flex" flexDirection="column" gap={2}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2">Pendapatan 48 Jam Terakhir</Typography>
            <Typography variant="h6" fontWeight={600}>
              Rp {revenue48h.toLocaleString()}
            </Typography>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography fontWeight={600} mb={1}>
              Jam Ramai Transaksi
            </Typography>
            <HourBarChart data={hourlyData} />
          </Paper>
        </Box>
      </Box>

      {/* ================= TABLE AREA ================= */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", md: "row" }}
        gap={2}
        mt={2}
        mb={10}
      >
        <Box flex={7}>
          <Paper sx={{ p: 2 }}>
            <Typography fontWeight={600} mb={1}>
              Produk Paling Laris
            </Typography>
            <BestSellerTable data={bestSeller} products={products} />
          </Paper>
        </Box>

        <Box flex={5}>
          <Paper sx={{ p: 2 }}>
            <Typography fontWeight={600} mb={1}>
              Produk Terbaru
            </Typography>
            <LatestProductTable data={latestProducts} />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default ProductsAnalisisPage;
