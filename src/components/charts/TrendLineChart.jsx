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

          // selalu tampilkan label pertama & terakhir
          if (index === 0 || index === total - 1) {
            return categories[index];
          }

          // hitung interval supaya total label max 5
          const maxLabels = 5;
          const step = Math.ceil(total / maxLabels);

          // tampilkan label sesuai interval
          if (index % step === 0) {
            return categories[index];
          }

          // selain itu kosongkan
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
