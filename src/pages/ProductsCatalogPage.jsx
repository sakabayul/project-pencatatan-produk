import { useAuth } from "@/app/hooks";
import { listenProducts } from "@/services/productService";
import { listenGuards } from "@/services/guardService";
import { listenSales } from "@/services/salesService";
import { Button, TextField, Box, Typography, Grid } from "@mui/material";
import { useEffect, useMemo } from "react";

import { useCatalogPageState } from "@/features/catalog/useCatalogPageState";
import KatalogPaymentModal from "@/components/katalog/KatalogPaymentModal";
import KatalogTable from "@/components/katalog/KatalogTable";
import EmptyState from "@/components/common/EmptyState";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";
import { useNavigate } from "react-router-dom";
import { canAddTransaction } from "@/utils/planLimit";
import { countMonthlyTransactions } from "@/utils/helper";

export default function ProductCatalogPage() {
  const navigate = useNavigate();
  const { user, subscriptions } = useAuth();
  const { state, dispatch } = useCatalogPageState();

  const {
    products,
    guards,
    sales,
    productsLoaded,
    guardsLoaded,
    salesLoaded,
    openPay,
    cart,
    search,
    feedback,
  } = state;



  // ============================
  // 🔥 LISTEN FIRESTORE
  // ============================
  // 🔥 REALTIME PRODUCTS
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenProducts(user.workspaceId, (data) => {
      dispatch({ type: "SET_PRODUCTS", payload: data });
    });

    return () => unsub();
  }, [user?.workspaceId, dispatch]);

  // 🔥 REALTIME GUARDS
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenGuards(user.workspaceId, (data) => {
      dispatch({ type: "SET_GUARDS", payload: data });
    });

    return () => unsub();
  }, [user?.workspaceId, dispatch]);

  // 🔥 REALTIME SALES
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenSales(user.workspaceId, (data) => {
      dispatch({ type: "SET_SALES", payload: data });
    });

    return () => unsub();
  }, [user?.workspaceId, dispatch]);



  // ============================
  // 🔍 FILTER & HANDLE
  // ============================
  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [products, search]);
  const addToCart = (product) => {
    const existing = cart[product.id];

    const newCart = {
      ...cart,
      [product.id]: {
        product_id: product.id,
        name: product.name,
        priceSell: product.priceSell,
        priceBuy: product.priceBuy,
        stock: product.stock,
        qty: existing ? existing.qty + 1 : 1,
      },
    };

    dispatch({ type: "SET_CART", payload: newCart });
  };
  const updateQty = (id, qty) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    if (qty > product.stock) return;

    if (qty <= 0) {
      const newCart = { ...cart };
      delete newCart[id];
      dispatch({ type: "SET_CART", payload: newCart });
      return;
    }

    dispatch({
      type: "SET_CART",
      payload: {
        ...cart,
        [id]: {
          ...cart[id],
          qty,
        },
      },
    });
  };
  const total = useMemo(() => {
    return Object.values(cart).reduce(
      (sum, item) => sum + item.qty * item.priceSell,
      0,
    );
  }, [cart]);
  const handlePay = () => {
    if (!canAddTransaction(subscriptions, countMonthlyTransactions(sales))) {
      dispatch({
        type: "SET_FEEDBACK",
        payload: {
          open: true,
          status: "error",
          message: "Limit penjualan bulan ini sudah tercapai. Silahkan upgrade 🚀",
          redirectTo: "/pricing",
        },
      });
      return;
    }

    dispatch({ type: "OPEN_PAY" });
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



  // ============================
  // 🌀 STATE LOADING
  // ============================
  const loading = productsLoaded && guardsLoaded && salesLoaded;
  if (!loading) {
    return (
      <AnimatedLoading text="Menyiapkan Katalog Produk..." />
    );
  }



  // ============================
  // 🖥️ UI
  // ============================
  if (products.length !== 0 && guards.length !== 0) {
    return (
      <Box>
        {/* HEADER */}
        <Box mb={3}>
          <Typography variant="h5" fontWeight={600}>
            Katalog Produk
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pilih produk yang dibeli pelanggan. Produk yang dipilih akan
            otomatis masuk ke keranjang.
          </Typography>
        </Box>

        {/* SEARCH */}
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
            Search Produk
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={2}>
            Gunakan filter di bawah untuk mempersempit produk yang ingin
            ditampilkan.
          </Typography>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                label="Cari Produk"
                placeholder="contoh: Aqua, Sabun"
                size="small"
                fullWidth
                value={search}
                onChange={(e) => dispatch({ type: "SET_SEARCH", payload: e.target.value })}
                helperText="Pencarian berdasarkan nama produk"
                sx={{
                  width: {
                    xs: 200, // mobile
                    md: 250, // desktop
                  },
                }}
              />
            </Grid>
          </Grid>
        </Box>

        {/* TABLE */}
        <KatalogTable
          filtered={filteredProducts}
          cart={cart}
          addToCart={addToCart}
          updateQty={updateQty}
        />

        {/* FOOTER SUMMARY */}
        <Box
          mt={3}
          mb={10}
          p={2}
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          sx={{
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            backgroundColor: "background.paper",
          }}
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              Total Belanja
            </Typography>
            <Typography fontWeight={600} fontSize={18}>
              Rp {total.toLocaleString()}
            </Typography>
          </Box>

          <Button
            variant="contained"
            size="large"
            disabled={Object.keys(cart).length === 0}
            onClick={handlePay}
          >
            Lanjut ke Pembayaran
          </Button>
        </Box>

        {/* PAYMENT MODAL */}
        <KatalogPaymentModal
          guards={guards}
          open={openPay}
          cart={cart}
          total={total}
          onClose={() => dispatch({ type: "CLOSE_PAY" })}
          onSuccess={() => {
            dispatch({ type: "RESET_CART" });
            dispatch({ type: "CLOSE_PAY" });
          }}
          dispatch={dispatch}
        />

        <FeedbackModal
          open={feedback.open}
          status={feedback.status}
          message={feedback.message}
          onClose={closeFeedback}
        />
      </Box>
    );
  } else {
    return (
      <EmptyState
        title="Tidak Bisa Akses Katalog"
        description="Silakan tambahkan produk & penjaga terlebih dahulu."
      />
    );
  }
}
