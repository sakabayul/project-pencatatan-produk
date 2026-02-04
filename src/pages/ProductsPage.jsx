import { Box, Typography, TextField, Grid, IconButton } from "@mui/material";
import { useState } from "react";
import ProductsTable from "@/components/products/ProductsTable";
import ProductFormModal from "@/components/products/ProductFormModal";
import { useAppSelector } from "@/app/hooks";
import { Add } from "@mui/icons-material";
import EmptyState from "@/components/common/EmptyState";

export default function ProductsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const products = useAppSelector((state) => state.products);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("ASC");

  const filtered = products
    .filter((p) => p.nama_barang.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sort === "ASC" ? a.stok - b.stok : b.stok - a.stok));

  const handleAdd = () => {
    setSelected(null);
    setOpen(true);
  };

  const handleEdit = (product) => {
    setSelected(product);
    setOpen(true);
  };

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
          onClose={() => {
            setOpen(false);
          }}
        />
      </>
    );
  }

  return (
    <Box mb={10}>
      <Typography variant="h5">Data Produk</Typography>

      {/* SEARCH, SORT, & ADD */}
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
            label="Cari Produk"
            onChange={(e) => setSearch(e.target.value)}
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
              borderRadius: 1, // ⬅️ ini kuncinya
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

      <ProductsTable onEdit={handleEdit} filtered={filtered} />

      <ProductFormModal
        open={open}
        data={selected}
        onClose={() => {
          setOpen(false);
        }}
      />
    </Box>
  );
}
