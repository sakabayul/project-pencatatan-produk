import { useAppSelector } from '@/app/hooks'
import {
  selectTotalRevenue,
  selectRevenueByDate,
  selectBestProducts,
  selectTopGuards
} from '@/features/sales/salesSelectors'
import { ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useMemo, useState } from 'react'
import dayjs from 'dayjs'


import RevenueChart from '@/charts/RevenueChart'
import ProductChart from '@/charts/ProductChart'
import GuardChart from '@/charts/GuardChart'

import { Box, Typography, Grid, Card, CardContent } from '@mui/material'

export default function AnalysisPage() {
  const [mode, setMode] = useState('daily') // daily | monthly
  const sales = useAppSelector(state => state.sales)

  const filteredSales = useMemo(() => {
    if (mode === 'daily') return sales

    // MODE BULANAN
    const map = {}

    sales.forEach(sale => {
      const month = dayjs(sale.tanggal).format('YYYY-MM')
      map[month] = (map[month] || 0) + sale.total
    })

    return Object.entries(map).map(([date, total]) => ({
      tanggal: date,
      total,
      items: [] // dummy supaya kompatibel selector
    }))
  }, [sales, mode])

  const totalRevenue = selectTotalRevenue(filteredSales)
  const revenueByDate = selectRevenueByDate(filteredSales)
  const bestProducts = selectBestProducts(filteredSales)
  const topGuards = selectTopGuards(filteredSales)


  return (
    <Box>
      <ToggleButtonGroup
        value={mode}
        exclusive
        onChange={(_, value) => value && setMode(value)}
        sx={{ mb: 2 }}
      >
        <ToggleButton value="daily">
          Harian
        </ToggleButton>

        <ToggleButton value="monthly">
          Bulanan
        </ToggleButton>
      </ToggleButtonGroup>

      <Typography variant="h5" mb={2}>
        Analisis Penjualan
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography>Total Pendapatan</Typography>
              <Typography variant="h6">
                Rp {totalRevenue.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <RevenueChart data={revenueByDate} mode={mode} />
        </Grid>

        {mode === 'daily' && (
          <>
            <Grid item xs={12} md={6}>
              <ProductChart data={bestProducts} />
            </Grid>

            <Grid item xs={12} md={6}>
              <GuardChart data={topGuards} />
            </Grid>
          </>
        )}
        
        {mode === 'monthly' && (
          <Typography variant="caption" color="text.secondary">
            Analisis produk dan penjaga hanya tersedia pada mode harian.
          </Typography>
        )}

      </Grid>
    </Box>
  )
}
