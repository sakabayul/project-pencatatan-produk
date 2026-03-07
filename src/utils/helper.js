import dayjs from 'dayjs'

export const parseDate = (value) => {
  if (!value) return "-";

  let dateObj;

  // 🔹 Firestore Timestamp
  if (typeof value?.toDate === "function") {
    dateObj = value.toDate();
  }
  // 🔹 Dayjs object
  else if (value?.$d) {
    dateObj = value.$d;
  }
  // 🔹 Date object
  else if (value instanceof Date) {
    dateObj = value;
  }
  // 🔹 String (YYYY-MM-DD)
  else if (typeof value === "string") {
    dateObj = new Date(value);
  } else {
    return "-";
  }

  return dayjs(dateObj).format("DD MMM YYYY");
};

export const parseMonth = (value) => {
  if (!value) return "-";

  let dateObj;

  // 🔹 Firestore Timestamp
  if (typeof value?.toDate === "function") {
    dateObj = value.toDate();
  }
  // 🔹 Dayjs object
  else if (value?.$d) {
    dateObj = value.$d;
  }
  // 🔹 Date object
  else if (value instanceof Date) {
    dateObj = value;
  }
  // 🔹 String (YYYY-MM-DD)
  else if (typeof value === "string") {
    dateObj = new Date(value);
  } else {
    return "-";
  }

  return dayjs(dateObj).format("MMM YYYY");
};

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

    const year = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, "0")

    const formatted = `${year}-${m}`

    return formatted === month
  })
}

export const filterByDateRange = (data, start, end) => {
  if (!start || !end) {
    alert("Tanggal harus diisi")
    return []
  }

  const startDate = new Date(start)
  const endDate = new Date(end)

  // set ke akhir hari
  endDate.setHours(23, 59, 59, 999)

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

export const buildGlobalSummary = (sales, guards = []) => {
  let totalHarga = 0;
  let totalModal = 0;
  let totalJual = 0;
  let totalDiskon = 0;

  const metode = {};
  const penjaga = {};

  // 🔥 buat lookup guard biar cepat
  const guardMap = new Map(guards.map((g) => [g.id, g.name]));

  sales.forEach((data) => {
    totalHarga += data.total;
    totalJual += data.finalTotal || 0;
    totalDiskon += data.discountValue || 0;

    data.items.forEach((i) => {
      totalModal += i.qty * i.priceBuy;
    });

    // =========================
    // METODE PEMBAYARAN
    // =========================
    metode[data.paymentMethod] =
      (metode[data.paymentMethod] || 0) + 1;

    // =========================
    // PENJAGA (pakai cashierId)
    // =========================
    const guardName =
      guardMap.get(data.cashierId) ||
      data.namePenjaga || // fallback lama kalau ada
      "Tidak diketahui";

    penjaga[guardName] = (penjaga[guardName] || 0) + 1;
  });

  return {
    totalHarga,
    totalModal,
    totalJual,
    totalDiskon,
    totalUntung: totalJual - totalModal,
    metode,
    penjaga,
  };
};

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

export const countMonthlyTransactions = (sales) => {
  const now = new Date()

  return sales.filter((sale) => {
    const date = sale.createdAt.toDate()

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    )
  }).length
};

export const showAfterDelay = (callback, delay = 1000) => {
  const timer = setTimeout(() => {
    callback(true);
  }, delay);

  return () => clearTimeout(timer);
};

export const formatRupiah = (value) => {
  if (!value) return "";
  return new Intl.NumberFormat("id-ID").format(value);
};

export const formatFeatureName = (value) => {
  if (!value) return "";
  
  return value.replace(/([A-Z])/g, " $1")   // tambahkan spasi sebelum huruf besar
    .replace(/^./, (str) => str.toUpperCase()); // kapital huruf pertama
};