import dayjs from 'dayjs'

export const parseDate2 = (value) => {
  if (!value) return null;

  // Firestore Timestamp
  if (value.seconds) {
    return dayjs.unix(value.seconds);
  }

  // fallback (jaga-jaga)
  return dayjs(value);
};

export const filterSalesByRange = (sales, rangeInDays) => {
  if (rangeInDays === "all") return sales;

  const startDate = dayjs().subtract(rangeInDays, "day");

  return sales.filter((sale) => {
    const saleDate = parseDate2(sale.createdAt);

    // ⛔ JANGAN LANJUT JIKA NULL
    if (!saleDate || !saleDate.isValid()) return false;

    return saleDate.isAfter(startDate);
  });
};

export const groupSalesByDate = (sales) => {
  return sales.reduce((acc, sale) => {
    const dateObj = parseDate2(sale.createdAt);

    // ⛔ skip data rusak
    if (!dateObj || !dateObj.isValid()) return acc;

    const dateKey = dateObj.format("DD MMM YYYY");

    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }

    acc[dateKey].push(sale);
    return acc;
  }, {});
};

export const calculateDailyRevenue = (sales) => {
  const grouped = groupSalesByDate(sales);

  return Object.entries(grouped)
    .sort(([a], [b]) => new Date(a) - new Date(b)) // urut tahun -> bulan -> tanggal
    .map(([date, salesInDay]) => ({
      date,
      value: salesInDay.reduce(
        (sum, sale) => sum + (sale.finalTotal || 0),
        0
      ),
    }));
};

export const calculateDailyTransactions = (sales) => {
  const grouped = groupSalesByDate(sales);

  return Object.entries(grouped)
    .sort(([a], [b]) => new Date(a) - new Date(b))
    .map(([date, salesInDay]) => ({
      date,
      value: salesInDay.length,
    }));
};

export const calculateRevenueLast48Hours = (sales) => {
  const now = dayjs();
  const start = now.subtract(48, "hour");

  return sales
    .filter((sale) => {
      const saleDate = parseDate2(sale.createdAt);
      return saleDate && saleDate.isAfter(start);
    })
    .reduce((sum, sale) => sum + (sale.total || 0), 0);
};

export const calculateTransactionsPerHour = (sales) => {
  const now = dayjs().startOf('hour')
  const start = now.subtract(47, 'hour')

  const hourlyMap = {}

  // 1️⃣ Hitung transaksi yang ADA
  sales.forEach((sale) => {
    const date = parseDate2(sale.createdAt)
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
  const productMap = {};

  sales.forEach((sale) => {
    if (!Array.isArray(sale.items)) return;

    sale.items.forEach((item) => {
      if (!item.productId) return;

      if (!productMap[item.productId]) {
        productMap[item.productId] = {
          productId: item.productId,
          name: item.name,
          totalQty: 0,
        };
      }

      productMap[item.productId].totalQty += item.qty;
    });
  });

  return Object.values(productMap)
    .map((soldProduct) => {
      const product = products.find(
        (p) => p.id === soldProduct.productId
      );

      // ❗ jika product tidak ditemukan → return null
      if (!product) return null;

      return {
        productId: soldProduct.productId,
        name: product.name, // pakai nama dari master product
        totalQty: soldProduct.totalQty,
        stock: product.stock,
        priceSell: product.priceSell,
      };
    })
    .filter(Boolean) // ❗ buang yang null
    .sort((a, b) => b.totalQty - a.totalQty)
    .slice(0, limit);
};

export const getLatestProducts = (products, limit = 5) => {
  return [...products]
    .filter(p => p.createdAt) // safety
    .sort((a, b) => {
      const timeA = a.createdAt.seconds * 1000;
      const timeB = b.createdAt.seconds * 1000;
      return timeB - timeA; // terbaru di atas
    })
    .slice(0, limit);
};

