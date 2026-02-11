import { useAuth } from "@/app/hooks";
import { listenGuards } from "@/services/guardService";
import { listenProducts } from "@/services/productService";
import { Button, TextField, Box, Typography, Grid } from "@mui/material";
import { useEffect, useMemo, useState } from "react";

import KatalogPaymentModal from "@/components/katalog/KatalogPaymentModal";
import KatalogTable from "@/components/katalog/KatalogTable";
import EmptyState from "@/components/common/EmptyState";
import AnimatedLoading from "@/components/common/AnimatedLoading";
import FeedbackModal from "@/components/common/FeedbackModal";

export default function ProductCatalogPage() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [guards, setGuards] = useState([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [guardsLoaded, setGuardsLoaded] = useState(false);

  const [openPay, setOpenPay] = useState(false);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState("");

  const [feedback, setFeedback] = useState({
    open: false,
    status: "success",
    message: "",
  });

  // ============================
  // 🔥 LISTEN FIRESTORE
  // ============================
  // 🔥 REALTIME PRODUCTS
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenProducts(user.workspaceId, (data) => {
      setProducts(data);
      setProductsLoaded(true);
    });

    return () => unsub();
  }, [user?.workspaceId]);
  // 🔥 REALTIME GUARDS
  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenGuards(user.workspaceId, (data) => {
      setGuards(data);
      setGuardsLoaded(true);
    });

    return () => unsub();
  }, [user?.workspaceId]);

  // ============================
  // 🔍 FILTER & HANDLE
  // ============================
  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [products, search]);
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev[product.id];
      return {
        ...prev,
        [product.id]: {
          product_id: product.id,
          name: product.name,
          priceSell: product.priceSell,
          priceBuy: product.priceBuy,
          stock: product.stock,
          qty: existing ? existing.qty + 1 : 1,
        },
      };
    });
  };
  const updateQty = (id, qty) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    if (qty > product.stock) return;

    if (qty <= 0) {
      const newCart = { ...cart };
      delete newCart[id];
      setCart(newCart);
      return;
    }

    setCart((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        qty,
      },
    }));
  };
  const total = useMemo(() => {
    return Object.values(cart).reduce(
      (sum, item) => sum + item.qty * item.priceSell,
      0,
    );
  }, [cart]);

  // ============================
  // 🌀 STATE LOADING
  // ============================
  const loading = productsLoaded && guardsLoaded;
  if (!loading) {
    return (
      <>
        <AnimatedLoading text="Menyiapkan Data Katalog Produk..." />
      </>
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
            Search Data
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={2}>
            Gunakan filter di bawah untuk mempersempit data penjaga yang ingin
            ditampilkan.
          </Typography>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                label="Cari Produk"
                placeholder="Ketik nama produk, contoh: Aqua, Sabun"
                size="small"
                fullWidth
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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
          setCart={setCart}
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
            onClick={() => setOpenPay(true)}
          >
            Lanjut ke Pembayaran
          </Button>
        </Box>

        {/* PAYMENT MODAL */}
        <KatalogPaymentModal
          open={openPay}
          cart={cart}
          setCart={setCart}
          total={total}
          onClose={() => setOpenPay(false)}
          onSuccess={() => {
            setCart({});
            setOpenPay(false);
          }}
          guards={guards}
          setFeedback={setFeedback}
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
      <EmptyState
        title="Katalog Produk Kosong"
        description="Silakan tambahkan produk terlebih dahulu di halaman Produk."
      />
    );
  }
}
