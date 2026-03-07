import { Box, Typography, TextField, Grid, Paper, Button } from "@mui/material";
import { Add } from "@mui/icons-material";
import { useEffect, useMemo } from "react";
import { useAuth } from "@/app/hooks";
import { listenProducts } from "@/services/productService";

import ProductsTable from "@/components/products/ProductsTable";
import ProductFormModal from "@/components/products/ProductFormModal";
import EmptyState from "@/components/common/EmptyState";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";
import { canAddProduct } from "@/utils/planLimit";
import { useProductsPageState } from "@/features/products/useProductsPageState";
import { useNavigate } from "react-router-dom";

export default function ProductsPage() {
  const { user, subscriptions } = useAuth();
  const { state, dispatch } = useProductsPageState();
  const navigate = useNavigate();
  const {
    products,
    loading,
    open,
    openConfirm,
    selected,
    search,
    sort,
    feedback,
  } = state;

  // =========================
  // 🔥 LISTEN FIRESTORE
  // =========================
  useEffect(() => {
    if (!user?.workspaceId) return;

    dispatch({ type: "SET_LOADING", payload: true });

    const unsubscribe = listenProducts(
      user.workspaceId,
      (data) => {
        dispatch({ type: "SET_PRODUCTS", payload: data });
      },
      (error) => {
        console.error(error);
        dispatch({ type: "SET_LOADING", payload: false });
        dispatch({
          type: "SET_FEEDBACK",
          payload: {
            open: true,
            status: "error",
            message: "Produk tidak ditemukan!",
          },
        });
      },
    );

    return () => unsubscribe?.();
  }, [user?.workspaceId, dispatch]);



  // =========================
  // 🔎 FILTER & HANDLE
  // =========================
  const filteredProducts = useMemo(() => {
    const keyword = search.toLowerCase();

    return products
      .filter((p) => (p.name || "").toLowerCase().includes(keyword))
      .sort((a, b) => {
        // SORT BY NAME
        if (sort === "ASCN" || sort === "DESCN") {
          const compare = (a.name || "").localeCompare(b.name || "", "id-ID", {
            sensitivity: "base",
          });
          return sort === "ASCN" ? compare : -compare;
        }

        // SORT BY STOCK (NUMBER)
        if (sort === "ASC" || sort === "DESC") {
          return sort === "ASC"
            ? (a.stock || 0) - (b.stock || 0)
            : (b.stock || 0) - (a.stock || 0);
        }

        return 0;
      });
  }, [products, search, sort]);
  const handleAdd = () => {
    if (!canAddProduct(subscriptions, products.length)) {
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "error",
          message: "Limit produk sudah tercapai. Silahkan upgrade 🚀",
          redirectTo: "/pricing",
        },
      });
      return;
    }

    dispatch({ type: "OPEN_MODAL", payload: null });
  };
  const handleEdit = (product) => {
    dispatch({ type: "OPEN_MODAL", payload: product });
  };
  const closeFeedback = () => {
    if (feedback.redirectTo) {
      navigate(feedback.redirectTo);
    }

    dispatch({
      type: "SET_FEEDBACK",
      payload: { ...feedback, open: false, redirectTo: null },
    });
  };

  // =========================
  // 🌀 STATE LOADING
  // =========================
  if (!loading) {
    return <AnimatedLoading text="Menyiapkan Produk..." />;
  }

  // =========================
  // 🖥️ UI
  // =========================
  return (
    <>
      {products.length !== 0 ? (
        <Box mb={10}>
          {/* HEADER */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Box>
              <Typography variant="h5" fontWeight={600}>
                Manajemen Produk
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Kelola produk, stok, dan informasi barang yang kamu jual di
                sini.
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={handleAdd}
              sx={{ height: 40, ml: 3 }}
            >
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
              Search & Filter
            </Typography>

            <Typography variant="body2" color="text.secondary" mb={2}>
              Gunakan filter di bawah untuk mempersempit produk yang ingin
              ditampilkan.
            </Typography>

            <Grid container spacing={2} alignItems="center">
              {/* SEARCH */}
              <Grid item xs={12} md={4}>
                <TextField
                  label="Cari Produk"
                  placeholder="Nama produk atau kategori"
                  fullWidth
                  size="small"
                  value={search}
                  onChange={(e) =>
                    dispatch({ type: "SET_SEARCH", payload: e.target.value })
                  }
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
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  label="Urutkan"
                  fullWidth
                  size="small"
                  SelectProps={{ native: true }}
                  value={sort}
                  onChange={(e) =>
                    dispatch({ type: "SET_SORT", payload: e.target.value })
                  }
                  helperText="Urutkan produk, sesuai kebutuhan"
                  sx={{
                    width: {
                      xs: 155, // mobile
                      md: 250, // desktop
                    },
                  }}
                >
                  <option value="ASC">Paling Sedikit</option>
                  <option value="DESC">Paling Banyak</option>
                  <option value="ASCN">Nama A-Z</option>
                  <option value="DESCN">Nama Z-A</option>
                </TextField>
              </Grid>

              {/* ACTION */}
              <Grid
                item
                xs={12}
                display="flex"
                justifyContent={{ xs: "flex-start", md: "flex-end" }}
                gap={1}
                sx={{ mt:{ xs: 0, md: -2.5 } }}
              >
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => {
                    dispatch({ type: "SET_SEARCH", payload: "" });
                    dispatch({ type: "SET_SORT", payload: "ASC" });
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
            selected={selected}
            onEdit={handleEdit}
            openConfirm={openConfirm}
            dispatch={dispatch}
            onClose={() => {
              dispatch({ type: "CLOSE_MODAL" });
            }}
          />
        </Box>
      ) : (
        <EmptyState
          title="Tidak ada produk"
          description="Silakan tambahkan produk baru terlebih dahulu."
          handleAdd={handleAdd}
        />
      )}

      {/* MODAL */}
      <ProductFormModal
        products={products}
        open={open}
        data={selected}
        onClose={() => {
          dispatch({ type: "CLOSE_MODAL" });
        }}
        dispatch={dispatch}
      />

      <FeedbackModal
        open={feedback.open}
        status={feedback.status}
        message={feedback.message}
        onClose={closeFeedback}
      />
    </>
  );
}
