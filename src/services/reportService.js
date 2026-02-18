import { salesTemplate } from "@/templates/salesReportTemplate"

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
        recipe: "chrome-pdf"
      }
    })
  })

  if (!res.ok) {
    throw new Error("Gagal generate report")
  }

  const blob = await res.blob()

  // download file
  const url = window.URL.createObjectURL(blob)

  const a = document.createElement("a")
  a.href = url
  a.download = "laporan-sales.pdf"
  a.click()

  window.URL.revokeObjectURL(url)
}