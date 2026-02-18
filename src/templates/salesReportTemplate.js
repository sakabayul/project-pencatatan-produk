export function salesTemplate({ products, summary, filter }) {
  return `
  <html>
  <head>
    <style>
      body {
        font-family: Arial, sans-serif;
        font-size: 12px;
        padding: 30px;
        color: #333;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 2px solid #1976d2;
        padding-bottom: 10px;
        margin-bottom: 20px;
      }

      .logo {
        height: 50px;
      }

      .title {
        text-align: right;
      }

      .title h1 {
        margin: 0;
        font-size: 20px;
      }

      .subtitle {
        font-size: 12px;
        color: #666;
      }

      .summary {
        margin: 20px 0;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .card {
        flex: 1 1;
        border: 1px solid #ddd;
        padding: 10px;
        border-radius: 6px;
        background: #fafafa;
      }

      .card h3 {
        margin: 0;
        font-size: 12px;
        color: #777;
      }

      .card p {
        margin: 5px 0 0;
        font-size: 14px;
        font-weight: bold;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
      }

      th {
        background: #1976d2;
        color: white;
        padding: 8px;
        font-size: 11px;
      }

      td {
        border: 1px solid #ddd;
        padding: 6px;
        font-size: 11px;
      }

      tr:nth-child(even) {
        background: #f9f9f9;
      }

      .footer {
        position: fixed;
        bottom: 10px;
        left: 30px;
        right: 30px;
        font-size: 10px;
        color: #888;
        display: flex;
        justify-content: space-between;
      }

      .pageNumber:after {
        content: counter(page);
      }

      .totalPages:after {
        content: counter(pages);
      }
    </style>
  </head>

  <body>

    <!-- HEADER -->
    <div class="header">
      <img class="logo" src="https://i.ibb.co.com/your-logo.png" />
      
      <div class="title">
        <h1>LAPORAN PENJUALAN</h1>
        <div class="subtitle">
          ${
            filter.type === "monthly"
              ? `Periode Bulan: ${filter.month}`
              : `Periode: ${filter.startDate} s/d ${filter.endDate}`
          }
        </div>
      </div>
    </div>

    <!-- SUMMARY -->
    <div class="summary">
      <div class="card">
        <h3>Metode Pembayaran</h3>
        <p>
          ${Object.entries(summary.metode)
            .map(([k,v]) => `${k}: ${v} trs`)
            .join("<br/>")}
        </p>
      </div>

      <div class="card">
        <h3>Penjaga</h3>
        <p>
          ${Object.entries(summary.penjaga)
            .map(([k,v]) => `${k}: ${v} trs`)
            .join("<br/>")}
        </p>
      </div>

      <div class="card">
        <h3>Total Modal</h3>
        <p>Rp ${summary.totalModal.toLocaleString("id-ID")}</p>
      </div>

      <div class="card">
        <h3>Total Jual</h3>
        <p>Rp ${summary.totalJual.toLocaleString("id-ID")}</p>
      </div>

      <div class="card">
        <h3>Total Untung</h3>
        <p>Rp ${summary.totalUntung.toLocaleString("id-ID")}</p>
      </div>
    </div>

    <!-- TABLE PRODUK -->
    <table>
      <thead>
        <tr>
          <th>No</th>
          <th>Nama Barang</th>
          <th>QTY</th>
          <th>Total Modal</th>
          <th>Total Jual</th>
          <th>Total Untung</th>
        </tr>
      </thead>

      <tbody>
        ${products.map((p, i) => `
          <tr>
            <td style="text-align: center">${i + 1}</td>
            <td>${p.name}</td>
            <td style="text-align: center">${p.qty}</td>
            <td>Rp ${p.totalModal.toLocaleString("id-ID")}</td>
            <td>Rp ${p.totalJual.toLocaleString("id-ID")}</td>
            <td>Rp ${p.totalUntung.toLocaleString("id-ID")}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>

    <!-- FOOTER -->
    <div class="footer">
      <div>Dicetak: ${new Date().toLocaleString("id-ID")}</div>
      <div>
        Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span>
      </div>
    </div>

  </body>
  </html>
  `
}
