import {
  Store,
  Receipt,
  BarChart,
  Inventory,
  Group
} from '@mui/icons-material'

export const menus = [
  {
    label: 'Katalog',
    path: '/catalog',
    icon: Store,
  },
  {
    label: 'Penjualan',
    path: '/',
    icon: Receipt,
  },
  {
    label: 'Analisis',
    path: '/analysis',
    icon: BarChart,
    feature: "analytics",
    pricing: "/pricing"
  },
  {
    label: 'Produk',
    path: '/products',
    icon: Inventory,
  },
  {
    label: 'Penjaga',
    path: '/guards',
    icon: Group,
  }
]
