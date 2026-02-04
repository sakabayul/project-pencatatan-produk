import dayjs from 'dayjs'

export const parseDate = (dateString) => {
  return dayjs(dateString, 'YYYY-MM-DD HH:mm')
}

export const filterSalesByRange = (sales, rangeInDays) => {
  if (rangeInDays === 'all') return sales

  const now = dayjs()
  const startDate = now.subtract(rangeInDays, 'day')

  return sales.filter(sale => {
    const saleDate = parseDate(sale.tanggal)
    return saleDate.isAfter(startDate)
  })
}

export const groupSalesByDate = (sales) => {
  return sales.reduce((acc, sale) => {
    const dateKey = parseDate(sale.tanggal).format('YYYY-MM-DD')

    if (!acc[dateKey]) {
      acc[dateKey] = []
    }

    acc[dateKey].push(sale)
    return acc
  }, {})
}

export const calculateDailyRevenue = (sales) => {
  const grouped = groupSalesByDate(sales)

  return Object.keys(grouped).map(date => ({
    date,
    value: grouped[date].reduce((sum, sale) => sum + sale.total, 0)
  }))
}

export const calculateDailyTransactions = (sales) => {
  const grouped = groupSalesByDate(sales)

  return Object.keys(grouped).map(date => ({
    date,
    value: grouped[date].length
  }))
}

export const calculateRevenueLast48Hours = (sales) => {
  const now = dayjs()
  const start = now.subtract(48, 'hour')

  return sales
    .filter(sale => parseDate(sale.tanggal).isAfter(start))
    .reduce((sum, sale) => sum + sale.total, 0)
}

export const calculateTransactionsPerHour = (sales) => {
  const now = dayjs().startOf('hour')
  const start = now.subtract(47, 'hour')

  const hourlyMap = {}

  // 1️⃣ Hitung transaksi yang ADA
  sales.forEach((sale) => {
    const date = parseDate(sale.tanggal)
    if (date.isBefore(start) || date.isAfter(now)) return

    const hourKey = date.startOf('hour').format('YYYY-MM-DD HH')
    hourlyMap[hourKey] = (hourlyMap[hourKey] || 0) + 1
  })

  // 2️⃣ Generate SEMUA JAM selama 48 jam (TANPA isSameOrBefore)
  const result = []
  let current = start.clone()

  while (!current.isAfter(now)) {
    const key = current.format('YYYY-MM-DD HH')

    const dayLabel = current.isSame(now, 'day')
      ? 'Hari ini'
      : current.isSame(now.subtract(1, 'day'), 'day')
      ? 'Kemarin'
      : current.format('DD MMM')

    const startHour = current.format('HH.mm')
    const endHour = current.add(1, 'hour').format('HH.mm')

    result.push({
      hour: `${dayLabel}, ${startHour} - ${endHour}`,
      value: hourlyMap[key] || 0
    })

    current = current.add(1, 'hour')
  }

  return result
}

export const calculateBestSellerProducts = (sales, products, limit = 5) => {
  const productMap = {}

  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!productMap[item.product_id]) {
        productMap[item.product_id] = {
          product_id: item.product_id,
          nama_barang: item.nama_barang,
          total_qty: 0,
        }
      }
      productMap[item.product_id].total_qty += item.qty
    })
  })

  return Object.values(productMap)
    .map(product => {
      const stock = products.find(p => p.id === product.product_id)?.stok || 0
      return { ...product, stok: stock }
    })
    .sort((a, b) => b.total_qty - a.total_qty)
    .slice(0, limit)
}

export const getLatestProducts = (products, limit = 5) => {
  return [...products]
    .sort((a, b) => parseDate(b.tanggal) - parseDate(a.tanggal))
    .slice(0, limit)
}
