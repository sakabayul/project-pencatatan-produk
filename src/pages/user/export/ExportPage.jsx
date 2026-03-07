import {
  Box,
  Button,
  Typography,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  Stack,
} from "@mui/material";
import dayjs from "dayjs";
import { useAuth } from "@/app/hooks";
import { listenSales } from "@/services/salesService";
import { listenGuards } from "@/services/guardService";
import { listenProducts } from "@/services/productService";
import { useState, useEffect, useMemo } from "react";
import { generateSalesReport } from "@/services/reportService";
import {
  filterByDateRange,
  filterByMonth,
  buildProductSummary,
  buildGlobalSummary,
  mergeSalesWithProductName,
} from "@/utils/helper";

import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";

export default function ExportPage() {
  const { user } = useAuth();

  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [guards, setGuards] = useState([]);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [guardsLoaded, setGuardsLoaded] = useState(false);

  const [mode, setMode] = useState("monthly");
  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
  });

  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenSales(user.workspaceId, (data) => {
      setSales(data);
      setSalesLoaded(true);
    });

    return () => unsub();
  }, [user?.workspaceId]);

  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenProducts(user.workspaceId, (data) => {
      setProducts(data);
      setProductsLoaded(true);
    });

    return () => unsub();
  }, [user?.workspaceId]);

  useEffect(() => {
      if (!user?.workspaceId) return;
  
      const unsub = listenGuards(user.workspaceId, (data) => {
        setGuards(data);
        setGuardsLoaded(true);
      });
  
      return () => unsub();
    }, [user?.workspaceId]);

  const validate = () => {
    if (mode === "range") {
      if (!startDate || !endDate) {
        alert("Tanggal mulai dan akhir harus diisi");
        return false;
      }

      if (new Date(endDate) < new Date(startDate)) {
        alert("Tanggal akhir tidak boleh sebelum tanggal mulai");
        return false;
      }
    }

    return true;
  };

  const salesWithProductName = useMemo(() => {
    return mergeSalesWithProductName(sales, products);
  }, [sales, products]);
  
  const handleExport = async () => {
    try {
      if (!validate()) return;

      setLoading(true);

      let filtered = [];

      if (mode === "monthly") {
        filtered = filterByMonth(salesWithProductName, month);
      } else {
        filtered = filterByDateRange(salesWithProductName, startDate, endDate);
      }

      if (filtered.length === 0) {
        setFeedback({
          open: true,
          status: "error",
          message: `Tidak ada data pada periode tersebut!`,
        });
        return;
      }

      const productSummary = buildProductSummary(filtered);
      const globalSummary = buildGlobalSummary(filtered, guards);

      await generateSalesReport({
        products: productSummary,
        summary: globalSummary,
        filter: {
          type: mode,
          month,
          startDate,
          endDate,
        },
      });
    } catch (err) {
      console.error(err);
      setFeedback({
        open: true,
        status: "error",
        message: `Terjadi kesalahan saat export!`,
      });
    } finally {
      setLoading(false);
    }
  };

  const loading2 = productsLoaded && salesLoaded && guardsLoaded;
  if (!loading2) {
    return <AnimatedLoading text="Menyiapkan Data Penjualan..." />;
  }

  const isRangeInvalid = mode === "range" && (!startDate || !endDate);

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={600} mb={2}>
        Export Data Penjualan
      </Typography>

      <Paper sx={{ p: 3 }}>
        {/* MODE */}
        <Typography mb={1}>Pilih Jenis Export</Typography>

        <ToggleButtonGroup
          value={mode}
          exclusive
          onChange={(e, val) => val && setMode(val)}
          sx={{ mb: 2 }}
        >
          <ToggleButton value="monthly">Bulanan</ToggleButton>
          <ToggleButton value="range">Tanggal</ToggleButton>
        </ToggleButtonGroup>

        {/* BULAN */}
        {mode === "monthly" && (
          <TextField
            label="Pilih Bulan"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            fullWidth
          />
        )}

        {/* RANGE */}
        {mode === "range" && (
          <Stack direction="row" gap={2}>
            <TextField
              label="Tanggal Mulai"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              fullWidth
            />
            <TextField
              label="Tanggal Akhir"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              fullWidth
            />
          </Stack>
        )}

        <Button
          variant="contained"
          sx={{ mt: 3 }}
          onClick={handleExport}
          disabled={loading || isRangeInvalid}
        >
          {loading ? "Memproses..." : "Export PDF"}
        </Button>
      </Paper>

      <FeedbackModal
        open={feedback.open}
        status={feedback.status}
        message={feedback.message}
        onClose={() => setFeedback({ ...feedback, open: false })}
      />
    </Box>
  );
}
