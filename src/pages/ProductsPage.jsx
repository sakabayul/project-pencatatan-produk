import {
  Box,
  Typography,
  TextField,
  Grid,
  IconButton,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";

import ProductsTable from "@/components/products/ProductsTable";
import ProductFormModal from "@/components/products/ProductFormModal";
import EmptyState from "@/components/common/EmptyState";

import { useAuth } from "@/app/hooks";
import { listenProducts } from "@/services/productService";

export default function ProductsPage() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("ASC");

  // ======================
  // 🔥 FETCH FROM FIRESTORE
  // ======================
  useEffect(() => {
    if (!user?.workspaceId) return;

    const fetchProducts = async () => {
      try {
        
        const unsub = await listenProducts(user.workspaceId, (data) => {
          setProducts(data);
          setLoading(false);
        });
        return unsub
      } catch (err) {
        console.error("Gagal ambil produk:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [user?.workspaceId]);

  // ======================
  // 🔎 FILTER & SORT
  // ======================
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) =>
        sort === "ASC" ? a.stock - b.stock : b.stock - a.stock
      );
  }, [products, search, sort]);

  const handleAdd = () => {
    setSelected(null);
    setOpen(true);
  };

  const handleEdit = (product) => {
    setSelected(product);
    setOpen(true);
  };

  // ======================
  // 🧠 STATE GUARD
  // ======================
  if (products.length === 0) {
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
          onClose={() => setOpen(false)}
        />
      </>
    );
  }

  // ======================
  // 🖥️ UI
  // ======================
  if (!loading) {
    return (
      <Box mb={10}>
        <Typography variant="h5">Data Produk</Typography>

        {/* SEARCH, SORT, ADD */}
        <Grid p={2} container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              label="Cari Produk"
              fullWidth
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              select
              label="Sort Stok"
              fullWidth
              SelectProps={{ native: true }}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="ASC">Paling Sedikit</option>
              <option value="DESC">Paling Banyak</option>
            </TextField>
          </Grid>

          <Grid item xs={12} md={4}>
            <IconButton
              color="primary"
              onClick={handleAdd}
              sx={{
                borderRadius: 1,
                width: 56,
                height: 56,
                border: "1px solid",
                borderColor: "primary.main",
              }}
            >
              <Add />
            </IconButton>
          </Grid>
        </Grid>

        <ProductsTable
          filtered={filteredProducts}
          onEdit={handleEdit}
        />

        <ProductFormModal
          open={open}
          data={selected}
          onClose={() => setOpen(false)}
        />
      </Box>
    );
  }
}
