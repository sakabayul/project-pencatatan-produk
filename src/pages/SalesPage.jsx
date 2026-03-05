import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Button,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";

import { useAuth } from "@/app/hooks";
import { listenSales } from "@/services/salesService";
import { listenGuards } from "@/services/guardService";
import { listenProducts } from "@/services/productService";

import SalesTable from "@/components/sales/SalesTable";
import EmptyState from "@/components/common/EmptyState";
import AnimatedLoading from "@/components/common/AnimatedLoading";

export default function SalesPage() {
  const { user } = useAuth();

  const [sales, setSales] = useState([]);
  const [guards, setGuards] = useState([]);
  const [products, setProducts] = useState([]);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [guardsLoaded, setGuardsLoaded] = useState(false);
  const [productsLoaded, setProductsLoaded] = useState(false);

  const [filters, setFilters] = useState({
    createdAt: "",
    paymentMethod: "",
    guards: "",
  });

  const PAYMENT_METHODS = [
    { label: "Tunai", value: "Tunai" },
    { label: "QRIS", value: "QRIS" },
    { label: "Transfer", value: "Transfer" },
  ];

  // ======================
  // 🔥 LISTEN DATA
  // ======================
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

    const unsub = listenGuards(user.workspaceId, (data) => {
      setGuards(data);
      setGuardsLoaded(true);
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


  // ======================
  // 🔍 FILTER & SORT
  // ======================
  const filteredSales = useMemo(() => {
    return [...sales]
      .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds)
      .filter((sale) => {
        const saleDate = sale.createdAt
          ? dayjs(sale.createdAt.toDate()).format("YYYY-MM-DD")
          : "";

        const matchTanggal = filters.createdAt
          ? saleDate === filters.createdAt
          : true;

        const matchPembayaran = filters.paymentMethod
          ? sale.paymentMethod === filters.paymentMethod
          : true;

        const matchPenjaga = filters.guards
          ? sale.cashierId === filters.guards
          : true;

        return matchTanggal && matchPembayaran && matchPenjaga;
      });
  }, [sales, filters]);

  // ======================
  // 🌀 STATE LOADING
  // ======================
  const loading = salesLoaded && guardsLoaded && productsLoaded;
  if (!loading) {
    return (
      <AnimatedLoading text="Menyiapkan Penjualan..." />
    );
  }

  // ======================
  // 🖥️ UI
  // ======================
  if (sales.length !== 0) {
    return (
      <Box mb={10}>
        {/* HEADER */}
        <Box mb={3}>
          <Typography variant="h5" fontWeight={600}>
            Riwayat Penjualan
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Lihat dan kelola penjualan berdasarkan tanggal, metode
            pembayaran, dan penjaga toko.
          </Typography>
        </Box>

        {/* FILTER CARD */}
        <Box
          p={1}
          mb={3}
          sx={{
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            backgroundColor: "background.paper",
          }}
        >
          <Typography variant="subtitle1" fontWeight={600} mb={1}>
            Filter
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={2}>
            Gunakan filter di bawah untuk mempersempit penjualan yang ingin
            ditampilkan.
          </Typography>

          <Grid container spacing={2} alignItems="center">
            {/* TANGGAL */}
            <Grid item xs={12} md={4}>
              <TextField
                id="createdAt"
                name="createdAt"
                type="date"
                label="Tanggal Penjualan"
                size="small"
                helperText="Tampilkan penjualan pada tanggal tertentu"
                InputLabelProps={{ shrink: true }}
                fullWidth
                value={filters.createdAt}
                onChange={(e) =>
                  setFilters({ ...filters, createdAt: e.target.value })
                }
                sx={{
                  width: {
                    xs: 155, // mobile
                    md: 250, // desktop
                  },
                }}
              />
            </Grid>

            {/* METODE PEMBAYARAN */}
            <Grid item xs={12} md={4}>
              <FormControl size="small" sx={{ width: { xs: 155, md: 250 } }}>
                <InputLabel id="payment-method-label">
                  Pembayaran
                </InputLabel>

                <Select
                  labelId="payment-method-label"
                  id="payment-method"
                  value={filters.paymentMethod}
                  label="Metode Pembayaran"
                  onChange={(e) =>
                    setFilters({ ...filters, paymentMethod: e.target.value })
                  }
                >
                  <MenuItem value="">Semua Metode</MenuItem>

                  {PAYMENT_METHODS.map((method) => (
                    <MenuItem key={method.value} value={method.value}>
                      {method.label}
                    </MenuItem>
                  ))}
                </Select>

                <FormHelperText>
                  Pilih metode pembayaran yang digunakan
                </FormHelperText>
              </FormControl>
            </Grid>

            {/* PENJAGA */}
            <Grid item xs={12} md={4} sx={{ width: { xs: 155, md: 250 } }}>
              <FormControl fullWidth size="small">
                <InputLabel id="guards-label">Penjaga Toko</InputLabel>

                <Select
                  labelId="guards-label"
                  id="guards"
                  name="guards"
                  value={filters.guards}
                  label="Penjaga Toko"
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      guards: e.target.value,
                    }))
                  }
                >
                  <MenuItem value="">Semua Penjaga</MenuItem>

                  {guards.map((g) => (
                    <MenuItem key={g.id} value={g.id}>
                      {g.name}
                    </MenuItem>
                  ))}
                </Select>

                <FormHelperText>
                  Filter berdasarkan penjaga yang bertugas
                </FormHelperText>
              </FormControl>
            </Grid>

            {/* RESET */}
            <Grid item xs={12} sx={{ mt:{ xs: -5, md: -2.5 } }}>
              <Button
                variant="outlined"
                color="error"
                onClick={() =>
                  setFilters({
                    createdAt: "",
                    paymentMethod: "",
                    guards: "",
                  })
                }
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </Box>

        {/* TABLE */}
        <SalesTable sales={filteredSales} guards={guards} products={products} />
      </Box>
    );
  } else {
    return (
      <EmptyState
        title="Tidak ada penjualan"
        description="Silahkan buat transaksi terlebih dahulu."
      />
    );
  }
}
