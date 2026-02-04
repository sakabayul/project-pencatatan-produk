import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { baseLineChartOptions } from './baseChartOptions'

const TrendLineChart = ({ title, data, yLabel }) => {
  const options = {
    ...baseLineChartOptions,
    title: {
      text: title,
    },
    xAxis: {
      categories: data.map(item => item.date),
    },
    yAxis: {
      title: {
        text: yLabel,
      },
    },
    series: [
      {
        name: title,
        data: data.map(item => item.value),
      },
    ],
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default TrendLineChart
