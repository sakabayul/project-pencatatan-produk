import dayjs from 'dayjs'

// Total pendapatan
export const selectTotalRevenue = sales =>
  sales.reduce((sum, s) => sum + s.total, 0)

// Pendapatan per tanggal
export const selectRevenueByDate = sales => {
  const map = {}

  sales.forEach(sale => {
    const date = sale.tanggal
    map[date] = (map[date] || 0) + sale.total
  })

  return Object.entries(map)
    .map(([date, total]) => ({
      date,
      total
    }))
    .sort((a, b) =>
      dayjs(a.date).unix() - dayjs(b.date).unix()
    )
}

// Produk terlaris
export const selectBestProducts = sales => {
  const map = {}

  sales.forEach(sale => {
    sale.items.forEach(item => {
      map[item.nama_barang] =
        (map[item.nama_barang] || 0) + item.qty
    })
  })

  return Object.entries(map).map(([name, qty]) => ({
    name,
    qty
  }))
}

// Penjaga teraktif
export const selectTopGuards = sales => {
  const map = {}

  sales.forEach(sale => {
    const name = sale.penjaga_nama
    map[name] = (map[name] || 0) + 1
  })

  return Object.entries(map).map(([name, total]) => ({
    name,
    total
  }))
}
