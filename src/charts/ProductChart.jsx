import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

export default function ProductChart({ data }) {
  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={{
        title: { text: 'Produk Terlaris' },
        xAxis: {
          categories: data.map(d => d.name)
        },
        series: [{
          type: 'bar',
          name: 'Terjual',
          data: data.map(d => d.qty)
        }]
      }}
    />
  )
}
