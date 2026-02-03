export const calculateSaleSummary = (sale) => {
  let totalAsli = 0
  let totalJual = 0

  sale.items.forEach(item => {
    totalAsli += item.harga_asli * item.qty
    totalJual += item.harga_jual * item.qty
  })

  return {
    totalProduk: sale.items.length,
    totalAsli,
    totalJual,
    laba: totalJual - totalAsli
  }
}
