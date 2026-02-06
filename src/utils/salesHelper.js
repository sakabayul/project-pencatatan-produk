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
