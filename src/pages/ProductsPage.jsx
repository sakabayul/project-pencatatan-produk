import {
  Box,
  Typography,
  TextField,
  Grid,
  Paper,
  Button,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/hooks";
import { listenProducts } from "@/services/productService";

import ProductsTable from "@/components/products/ProductsTable";
import ProductFormModal from "@/components/products/ProductFormModal";
import EmptyState from "@/components/common/EmptyState";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";

export default function ProductsPage() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("ASC");

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
  });

  // =========================
  // 🔥 FETCH FROM FIRESTORE
  // =========================
  useEffect(() => {
    if (!user?.workspaceId) return;

    const fetchProducts = async () => {
      try {
        const unsub = await listenProducts(user.workspaceId, (data) => {
          setProducts(data);
          setLoading(false);
        });
        return unsub;
      } catch (err) {
        console.error("Gagal ambil produk:", err);
      }
    };

    fetchProducts();
  }, [user?.workspaceId]);

  // =========================
  // 🔎 FILTER & HANDLE
  // =========================
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => (sort === "ASC" ? a.stock - b.stock : b.stock - a.stock));
  }, [products, search, sort]);
  const handleAdd = () => {
    setSelected(null);
    setOpen(true);
  };
  const handleEdit = (product) => {
    setSelected(product);
    setOpen(true);
  };

  // =========================
  // 🌀 STATE LOADING
  // =========================
  if (loading) {
    return (
      <>
        <AnimatedLoading text="Menyiapkan Data Produk..." />
      </>
    );
  }

  // =========================
  // 🖥️ UI
  // =========================
  if (products.length !== 0) {
    return (
      <Box mb={10}>
        {/* HEADER */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h5" fontWeight={600}>
              Manajemen Produk
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Kelola data produk, stok, dan informasi barang yang kamu jual di
              sini.
            </Typography>
          </Box>

          <Button variant="contained" onClick={handleAdd} sx={{ height: 40, ml: 3 }}>
            {<Add />}
          </Button>
        </Box>

        {/* FILTER & ACTION */}
        <Paper
          elevation={0}
          sx={{
            p: 1,
            mb: 3,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography variant="subtitle1" fontWeight={600} mb={1}>
            Search & Filter Data
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={2}>
            Gunakan filter di bawah untuk mempersempit data produk yang ingin
            ditampilkan.
          </Typography>

          <Grid container spacing={2} alignItems="center">
            {/* SEARCH */}
            <Grid
              item
              xs={12}
              md={4}
            >
              <TextField
                label="Cari Produk"
                placeholder="Nama produk atau kategori"
                fullWidth
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                helperText="Pencarian berdasarkan nama produk"
                sx={{
                  width: {
                    xs: 155, // mobile
                    md: 250, // desktop
                  },
                }}
              />
            </Grid>

            {/* SORT */}
            <Grid
              item
              xs={12}
              md={3}
            >
              <TextField
                select
                label="Urutkan Stok"
                fullWidth
                size="small"
                SelectProps={{ native: true }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                helperText="Lihat stok dari paling sedikit / banyak"
                sx={{
                  width: {
                    xs: 155, // mobile
                    md: 250, // desktop
                  },
                }}
              >
                <option value="ASC">Paling Sedikit</option>
                <option value="DESC">Paling Banyak</option>
              </TextField>
            </Grid>

            {/* ACTION */}
            <Grid
              item
              xs={12}
              md={5}
              display="flex"
              justifyContent={{ xs: "flex-start", md: "flex-end" }}
              gap={1}
            >
              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  setSearch("");
                  setSort("ASC");
                }}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* TABLE */}
        <ProductsTable
          filtered={filteredProducts}
          onEdit={handleEdit}
          setFeedback={setFeedback}
          openConfirm={openConfirm}
          setOpenConfirm={setOpenConfirm}
          onClose={() => {
            setOpen(false)
          }}
          selected={selected}
        />

        {/* MODAL */}
        <ProductFormModal
          open={open}
          data={selected}
          onClose={() => {
            setOpen(false)
          }}
          setFeedback={setFeedback}
          setOpenConfirm={setOpenConfirm}
        />

        <FeedbackModal
          open={feedback.open}
          status={feedback.status}
          message={feedback.message}
          onClose={() => setFeedback({ ...feedback, open: false })}
        />
      </Box>
    );
  } else {
    return (
      <>
        <EmptyState
          title="Tidak ada produk"
          description="Silakan tambahkan produk baru untuk memulai."
          handleAdd={handleAdd}
        />
        <ProductFormModal
          open={open}
          data={selected}
          onClose={() => {
            setOpen(false);
          }}
          setFeedback={setFeedback}
          setOpenConfirm={setOpenConfirm}
        />
      </>
    );
  }
}
