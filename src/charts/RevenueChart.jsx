import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

export default function RevenueChart({ data, mode }) {
  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={{
        title: {
          text: mode === 'monthly'
            ? 'Pendapatan Bulanan'
            : 'Pendapatan Harian'
        },
        xAxis: {
          categories: data.map(d => d.date)
        },
        series: [{
          type: 'line',
          name: 'Pendapatan',
          data: data.map(d => d.total)
        }]
      }}
    />
  )
}
