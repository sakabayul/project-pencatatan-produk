import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { baseLineChartOptions } from "./baseChartOptions";

const TrendLineChart = ({ title, data }) => {
  const categories = data.map((item) => item.date);

  const options = {
    ...baseLineChartOptions,
    title: {
      text: title,
    },
    xAxis: {
      categories,
      labels: {
        formatter: function () {
          const index = this.pos;
          const total = categories.length;

          const firstIndex = 0;
          const lastIndex = total - 1;
          const middleIndex = Math.floor(total / 2);

          if (index === firstIndex || index === middleIndex || index === lastIndex) {
            return categories[index];
          }

          return "";
        },
      },
    },
    yAxis: {
      title: {
        text: undefined,
      },
    },
    series: [
      {
        name: title,
        data: data.map((item) => item.value),
      },
    ],
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};

export default TrendLineChart;
