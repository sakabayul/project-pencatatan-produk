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

const ProductsAnalisisPage = () => {
  const { user } = useAuth();

  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [productsLoaded, setProductsLoaded] = useState(false);

  const [range, setRange] = useState(28);
  const [mode, setMode] = useState("revenue");

  // ============================
  // 🔥 LISTEN FIRESTORE EFFECT
  // ============================
  // 🔥 LISTEN SALES
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenSales(user.workspaceId, (data) => {
      setSales(data);
      setSalesLoaded(true);
    });

    return unsub;
  }, [user?.workspaceId]);
  // 🔥 LISTEN PRODUCTS
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenProducts(user.workspaceId, (data) => {
      setProducts(data);
      setProductsLoaded(true);
    });

    return unsub;
  }, [user?.workspaceId]);

  // ============================
  // 📊 CALCULATIONS
  // ============================
  const filteredSales = useMemo(
    () => filterSalesByRange(sales, range),
    [sales, range],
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

  // ============================
  // 🌀 STATE LOADING
  // ============================
  const loading = productsLoaded && salesLoaded;
  if (!loading) {
    return (
      <>
        <AnimatedLoading text="Menyiapkan Data Analisis..." />
      </>
    );
  }

  // ============================
  // 🖥️ UI
  // ============================
  if (sales.length !== 0) {
    return (
      <Box
        sx={{
          width: "100%", // ⬅️ JANGAN 100vw
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">
            Produk Analisis
          </Typography>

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
              </Box>

              {/* Chart */}
              <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                <TrendLineChart
                  title={
                    mode === "revenue" ? "Total Pendapatan" : "Total Transaksi"
                  }
                  data={lineData}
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
  } else {
    return (
      <EmptyState
        title="Data Analisis Kosong"
        description="Belum ada data penjualan atau produk"
      />
    );
  }
};

export default ProductsAnalisisPage;
