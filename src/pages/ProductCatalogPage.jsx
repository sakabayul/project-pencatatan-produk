import { Button, TextField, Box, Typography, Grid } from '@mui/material'
import { useState, useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import KatalogPaymentModal from '@/components/katalog/KatalogPaymentModal'
import KatalogTable from '@/components/katalog/KatalogTable'
import EmptyState from '@/components/common/EmptyState'

export default function ProductCatalogPage() {
  const [openPay, setOpenPay] = useState(false)
  const [cart, setCart] = useState({})
  const [search, setSearch] = useState('')

  const products = useAppSelector(state => state.products)
  
  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.nama_barang
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [products, search])

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev[product.id]
      return {
        ...prev,
        [product.id]: {
          product_id: product.id,
          nama_barang: product.nama_barang,
          harga_jual: product.harga_jual,
          harga_asli: product.harga_asli,
          stok: product.stok,
          qty: existing ? existing.qty + 1 : 1
        }
      }
    })
  }

  const updateQty = (id, qty) => {
    const product = products.find(p => p.id === id)
    if (!product) return

    if (qty > product.stok) return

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

  const total = useMemo(() => {
    return Object.values(cart)
      .reduce((sum, item) => sum + item.qty * item.harga_jual, 0)
  }, [cart])

  if (products.length === 0) {
    return (
      <EmptyState
        title="Katalog Produk Kosong"
        description="Silakan tambahkan produk terlebih dahulu di halaman Produk."
      />
    )
  }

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
      />
    </Box>
  )
}
