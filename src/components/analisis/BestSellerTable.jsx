import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material'

const BestSellerTable = ({ data }) => {
  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Nama Produk</TableCell>
            <TableCell align="right">Jumlah Terjual</TableCell>
            <TableCell align="right">Sisa Stok</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {data.map((row) => (
            <TableRow key={row.product_id}>
              <TableCell>{row.nama_barang}</TableCell>
              <TableCell align="right">{row.total_qty}</TableCell>
              <TableCell align="right">{row.stok}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default BestSellerTable
