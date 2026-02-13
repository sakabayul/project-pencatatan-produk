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