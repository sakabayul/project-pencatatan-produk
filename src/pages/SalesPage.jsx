import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Button,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";

import SalesTable from "@/components/sales/SalesTable";
import EmptyState from "@/components/common/EmptyState";

import { useAuth } from "@/app/hooks";
import { listenSales } from "@/services/salesService";
import { listenGuards } from "@/services/guardService";

export default function SalesPage() {
  const { user } = useAuth();

  const [sales, setSales] = useState([]);
  const [guards, setGuards] = useState([]);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [guardsLoaded, setGuardsLoaded] = useState(false);

  const [filters, setFilters] = useState({
    createdAt: "",
    paymentMethod: "",
    guards: "",
  });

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
  // 🌀 STATE
  // ======================
  if (sales.length === 0) {
    return (
      <EmptyState
        title="Data Penjualan Kosong"
        description="Belum ada transaksi penjualan"
      />
    );
  }

  // ======================
  // 🧱 UI
  // ======================
  const loading = salesLoaded && guardsLoaded;
  if (loading) {
    return (
      <Box mb={10}>
        <Typography variant="h5">
          Penjualan
        </Typography>

        {/* FILTER */}
        <Grid p={2} container spacing={2}>
          <Grid
            item
            xs={12}
            md={4}
            sx={{
              width: {
                xs: 145, // mobile
                md: 200, // desktop
              },
            }}
          >
            <TextField
              id="createdAt"
              name="createdAt"
              type="date"
              label="Tanggal"
              InputLabelProps={{ shrink: true }}
              fullWidth
              value={filters.createdAt}
              onChange={(e) =>
                setFilters({ ...filters, createdAt: e.target.value })
              }
            />
          </Grid>

          <Grid
            item
            xs={12}
            md={4}
            sx={{
              width: {
                xs: 145, // mobile
                md: 200, // desktop
              },
            }}
          >
            <TextField
              id="paymentMethod"
              name="paymentMethod"
              select
              label="Jenis Pembayaran"
              fullWidth
              value={filters.paymentMethod}
              onChange={(e) =>
                setFilters({ ...filters, paymentMethod: e.target.value })
              }
            >
              <MenuItem value="">Semua</MenuItem>
              <MenuItem value="Tunai">Tunai</MenuItem>
              <MenuItem value="QRIS">QRIS</MenuItem>
              <MenuItem value="Transfer">Transfer</MenuItem>
            </TextField>
          </Grid>

          <Grid
            item
            xs={12}
            md={4}
            sx={{
              width: {
                xs: 145, // mobile
                md: 200, // desktop
              },
            }}
          >
            <TextField
              id="guards"
              name="guards"
              select
              label="Penjaga"
              fullWidth
              value={filters.guards}
              onChange={(e) =>
                setFilters({ ...filters, guards: e.target.value })
              }
            >
              <MenuItem value="">Semua</MenuItem>
              {guards.map((g) => (
                <MenuItem key={g.id} value={g.id}>
                  {g.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Button
            color="error"
            onClick={() =>
              setFilters({ createdAt: "", paymentMethod: "", guards: "" })
            }
          >
            Reset Filter
          </Button>
        </Grid>

        {/* TABLE */}
        <SalesTable sales={filteredSales} />
      </Box>
    );
  }
}
