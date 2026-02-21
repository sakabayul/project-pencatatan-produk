import { salesTemplate } from "@/templates/salesReportTemplate"
import { parseDate, parseMonth } from "@/utils/helper";

const REPORT_API_URL = import.meta.env.VITE_JSREPORT_API_KEY

export async function generateSalesReport(sales) {
  const html = salesTemplate(sales)

  const res = await fetch(REPORT_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      template: {
        content: html,
        engine: "none",
        recipe: "chrome-pdf",
        chrome: {
          format: "A4",          // ✅ ukuran A4
          marginTop: "5mm",
          marginBottom: "5mm",
          marginLeft: "2.5mm",
          marginRight: "2.5mm",
          printBackground: true  // biar warna dan style ikut
        }
      }
    })
  })

  if (!res.ok) {
    throw new Error("Gagal generate report")
  }

  const blob = await res.blob()

  // download file
  const url = window.URL.createObjectURL(blob)

  const namePdf = sales.filter.type === "monthly"?
    `Laporan Penjualan, ${parseMonth(sales.filter.month)}.pdf` :
    `Laporan Penjualan, ${parseDate(sales.filter.startDate)} - ${parseDate(sales.filter.endDate)}.pdf`

  const a = document.createElement("a")
  a.href = url
  a.download = namePdf
  a.click()

  window.URL.revokeObjectURL(url)
}