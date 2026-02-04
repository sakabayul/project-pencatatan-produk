import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Button
} from "@mui/material";
import { useMemo, useState } from "react";
import SalesTable from "@/components/sales/SalesTable";
import { useAppSelector } from "@/app/hooks";
import dayjs from "dayjs";
import EmptyState from "@/components/common/EmptyState";

export default function SalesPage() {
  const sales = useAppSelector((state) => state.sales);
  const guards = useAppSelector((state) => state.guards);

  const [filters, setFilters] = useState({
    tanggal: "",
    pembayaran: "",
    penjaga: ""
  });

  // 🔍 LOGIC FILTER
  const filteredSales = useMemo(() => {
    const parseDate = (str) => {
      return dayjs(str, 'YYYY-MM-DD / HH:mm')
    }

    const sortedSales = [...sales].sort((a, b) => {
      const dateA = parseDate(a.tanggal)
      const dateB = parseDate(b.tanggal)
      return dateB - dateA // terbaru di atas
    })

    return sortedSales.filter((sale) => {
      const matchTanggal = filters.tanggal
        ? dayjs(sale.tanggal).format("YYYY-MM-DD") === filters.tanggal
        : true;

      const matchPembayaran = filters.pembayaran
        ? sale.pembayaran === filters.pembayaran
        : true;

      const matchPenjaga = filters.penjaga
        ? sale.penjaga_id === filters.penjaga
        : true;

      return matchTanggal && matchPembayaran && matchPenjaga;
    });
  }, [sales, filters]);

  if (sales.length === 0) {
    return (
      <EmptyState
        title="Data Penjualan Kosong"
        description="Belum ada data penjualan yang bisa ditampilkan"
      />
    );
  }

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
            type="date"
            label="Tanggal"
            InputLabelProps={{ shrink: true }}
            fullWidth
            value={filters.tanggal}
            onChange={(e) =>
              setFilters({ ...filters, tanggal: e.target.value })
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
            select
            label="Jenis Pembayaran"
            fullWidth
            value={filters.pembayaran}
            onChange={(e) =>
              setFilters({ ...filters, pembayaran: e.target.value })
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
            select
            label="Penjaga"
            fullWidth
            value={filters.penjaga}
            onChange={(e) =>
              setFilters({ ...filters, penjaga: e.target.value })
            }
          >
            <MenuItem value="">Semua</MenuItem>
            {guards.map((g) => (
              <MenuItem key={g.id} value={g.id}>
                {g.nama}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Button
          color="error"
          onClick={() =>
            setFilters({ tanggal: "", pembayaran: "", penjaga: "" })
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
