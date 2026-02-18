import dayjs from 'dayjs'

export const parseDate = (value) => {
  return dayjs(value?.toDate()).format("DD MMM YYYY")
}

export const parseHour = (value) => {
  return dayjs(value?.toDate()).format("HH:mm")
}

export const parseDateHour = (value) => {
  return dayjs(value?.toDate()).format("DD MMM YYYY, HH:mm")
}

export const calculateSaleSummary = (sale) => {
  let totalAsli = 0
  let totalJual = 0

  sale.items.forEach(item => {
    totalAsli += item.priceBuy * item.qty
    totalJual += item.priceSell * item.qty
  })

  return {
    totalProduk: sale.items.length,
    totalAsli,
    totalJual,
    laba: totalJual - totalAsli
  }
}

export const convertFirestoreTimestamp = (ts) => {
  return new Date(ts.seconds * 1000)
}

export const filterByMonth = (data, month) => {
  return data.filter(item => {
    const d = convertFirestoreTimestamp(item.createdAt)
    const m = d.toISOString().slice(0, 7) // YYYY-MM
    return m === month
  })
}

export const filterByDateRange = (data, start, end) => {
  if (!start || !end) {
    alert("Tanggal harus diisi")
    return []
  }

  const startDate = new Date(start)
  const endDate = new Date(end)

  return data.filter(item => {
    const d = convertFirestoreTimestamp(item.createdAt)
    return d >= startDate && d <= endDate
  })
}

export const buildProductSummary = (sales) => {
  const map = {}

  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!map[item.productId]) {
        map[item.productId] = {
          name: item.productName || item.name,
          qty: 0,
          totalModal: 0,
          totalJual: 0,
          totalUntung: 0
        }
      }

      const row = map[item.productId]

      row.qty += item.qty
      row.totalModal += item.qty * item.priceBuy
      row.totalJual += item.qty * item.priceSell
      row.totalUntung = row.totalJual - row.totalModal
    })
  })

  return Object.values(map)
}

export const buildGlobalSummary = (sales) => {
  let totalModal = 0
  let totalJual = 0

  const metode = {}
  const penjaga = {}

  sales.forEach(s => {
    totalJual += s.total

    s.items.forEach(i => {
      totalModal += i.qty * i.priceBuy
    })

    // metode pembayaran
    metode[s.paymentMethod] = (metode[s.paymentMethod] || 0) + 1

    // penjaga
    penjaga[s.namePenjaga] = (penjaga[s.namePenjaga] || 0) + 1
  })

  return {
    totalModal,
    totalJual,
    totalUntung: totalJual - totalModal,
    metode,
    penjaga
  }
}

export const findNameData = (mainData, secondData, nameData) => {
  return mainData.find((g) => g.id === secondData)?.[nameData] || "";
};

export const mergeSalesWithProductName = (sales, products) => {
  const productMap = {};
  products.forEach((p) => {
    productMap[p.id] = p.name;
  });

  return sales.map((sale) => ({
    ...sale,
    items: sale.items.map((item) => ({
      ...item,
      productName: productMap[item.productId]
    }))
  }));
};

