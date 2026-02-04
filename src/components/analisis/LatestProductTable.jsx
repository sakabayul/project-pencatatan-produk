import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material'

const LatestProductTable = ({ data }) => {
  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Nama Produk</TableCell>
            <TableCell align="right">Stok</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {data.map((product) => (
            <TableRow key={product.id}>
              <TableCell>{product.nama_barang}</TableCell>
              <TableCell align="right">{product.stok}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default LatestProductTable
