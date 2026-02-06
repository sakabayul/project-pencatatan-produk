import { Button, TextField, Box, Typography, Grid } from "@mui/material"
import { useEffect, useMemo, useState } from "react"
import KatalogPaymentModal from "@/components/katalog/KatalogPaymentModal"
import KatalogTable from "@/components/katalog/KatalogTable"
import EmptyState from "@/components/common/EmptyState"
import { listenProducts } from "@/services/productService"
import { listenGuards } from "@/services/guardService"
import { useAuth } from "@/app/hooks"

export default function ProductCatalogPage() {
  const { user } = useAuth()

  const [products, setProducts] = useState([])
  const [guards, setGuards] = useState([])
  const [loading, setLoading] = useState(true)
  const [openPay, setOpenPay] = useState(false)
  const [cart, setCart] = useState({})
  const [search, setSearch] = useState("")

  // ======================
  // 🔥 LISTEN FIRESTORE
  // ======================
  useEffect(() => {
    if (!user?.workspaceId) return

    const unsub = listenGuards(user.workspaceId, (data) => {
      setGuards(data)
    })

    return () => unsub()
  }, [user?.workspaceId])

  // 🔥 REALTIME PRODUCTS
  useEffect(() => {
    if (!user?.workspaceId) return

    const unsub = listenProducts(user.workspaceId, (data) => {
      setProducts(data)
      setLoading(false)
    })

    return () => unsub()
  }, [user?.workspaceId])

  // 🔍 FILTER
  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase())
    )
  }, [products, search])

  // 🛒 ADD TO CART
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev[product.id]
      return {
        ...prev,
        [product.id]: {
          product_id: product.id,
          name: product.name,
          priceSell: product.priceSell,
          priceBuy: product.priceBuy,
          stock: product.stock,
          qty: existing ? existing.qty + 1 : 1
        }
      }
    })
  }

  // 🔁 UPDATE QTY
  const updateQty = (id, qty) => {
    const product = products.find(p => p.id === id)
    if (!product) return
    if (qty > product.stock) return

    if (qty <= 0) {
      const newCart = { ...cart }
      delete newCart[id]
      setCart(newCart)
      return
    }

    setCart(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        qty
      }
    }))
  }

  // 💰 TOTAL
  const total = useMemo(() => {
    return Object.values(cart)
      .reduce((sum, item) => sum + item.qty * item.priceSell, 0)
  }, [cart])

  // EMPTY STATE
  if (products.length === 0) {
    return (
      <EmptyState
        title="Katalog Produk Kosong"
        description="Silakan tambahkan produk terlebih dahulu di halaman Produk."
      />
    )
  }

  if (!loading) {
    return (
      <Box>
        <Typography variant="h5">
          Katalog Produk
        </Typography>

        {/* SEARCH */}
        <Grid p={2} container spacing={2}>
          <Grid item xs={12} md={4} width={250}>
            <TextField
              label="Cari nama barang"
              placeholder="Contoh: Aqua, Sabun, Kopi"
              fullWidth
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </Grid>
        </Grid>

        <KatalogTable
          filtered={filteredProducts}
          cart={cart}
          setCart={setCart}
          addToCart={addToCart}
          updateQty={updateQty}
        />

        <Box mt={3} mb={10} display="flex" justifyContent="space-between">
          <Typography fontWeight={600}>
            Total: Rp {total.toLocaleString()}
          </Typography>

          <Button
            variant="contained"
            disabled={Object.keys(cart).length === 0}
            onClick={() => setOpenPay(true)}
          >
            Bayar
          </Button>
        </Box>

        <KatalogPaymentModal
          open={openPay}
          cart={cart}
          total={total}
          onClose={() => setOpenPay(false)}
          onSuccess={() => {
            setCart({})
            setOpenPay(false)
          }}
          guards={guards}
        />
      </Box>
    )
  }
}
