import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

export default function GuardChart({ data }) {
  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={{
        title: { text: 'Penjaga Teraktif' },
        xAxis: {
          categories: data.map(d => d.name)
        },
        series: [{
          type: 'column',
          name: 'Jumlah Transaksi',
          data: data.map(d => d.total)
        }]
      }}
    />
  )
}
