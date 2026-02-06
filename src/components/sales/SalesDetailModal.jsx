import {
  Dialog, DialogTitle, DialogContent,
  Table, TableBody, TableCell,
  TableHead, TableRow, Button,
  TableFooter, TableContainer
} from '@mui/material'
import dayjs from 'dayjs'

export default function SalesDetailModal({ open, data, onClose }) {
  if (!data) return null

  const totals = data.items.reduce(
    (acc, item) => {
      const subtotal = item.priceSell * item.qty
      const totalAsli = item.priceBuy * item.qty
      const laba = subtotal - totalAsli

      acc.totalAsli += totalAsli
      acc.totalJual += subtotal
      acc.totalSubtotal += subtotal
      acc.totalLaba += laba

      return acc
    },
    {
      totalAsli: 0,
      totalJual: 0,
      totalSubtotal: 0,
      totalLaba: 0
    }
  )

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        Detail Penjualan ({dayjs(data.createdAt.toDate()).format("DD/MM/YYYY, HH:mm")})
      </DialogTitle>

      <DialogContent>
        <TableContainer>
          <Table sx={{ minWidth: 600 }}>
            <TableHead>
              <TableRow>
                <TableCell>Nama Barang</TableCell>
                <TableCell>Harga Asli</TableCell>
                <TableCell>Harga Jual</TableCell>
                <TableCell>Qty</TableCell>
                <TableCell>Laba = (HA - HJ) x Q</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {data.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>
                    Rp {item.priceBuy.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    Rp {item.priceSell.toLocaleString()}
                  </TableCell>
                  <TableCell>{item.qty}</TableCell>
                  <TableCell>
                    Rp {((item.priceSell - item.priceBuy) * item.qty).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>

            <TableFooter>
              <TableRow>
                <TableCell colSpan={1} sx={{ fontWeight: 'bold' }}>
                  TOTAL
                </TableCell>

                <TableCell sx={{ fontWeight: 'bold' }}>
                  Rp {totals.totalAsli.toLocaleString()}
                </TableCell>


                <TableCell sx={{ fontWeight: 'bold' }}>
                  Rp {totals.totalSubtotal.toLocaleString()}
                </TableCell>
                <TableCell />
                <TableCell
                  sx={{
                    fontWeight: 'bold',
                    color: totals.totalLaba < 0 ? 'error.main' : 'success.main'
                  }}
                >
                  Rp {totals.totalLaba.toLocaleString()}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>

        <Button
          sx={{ mt: 2 }}
          variant="contained"
          onClick={onClose}
        >
          Tutup
        </Button>
      </DialogContent>
    </Dialog>
  )
}
