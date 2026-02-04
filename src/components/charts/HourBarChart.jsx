import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { baseColumnChartOptions } from "./baseChartOptions";

const HourBarChart = ({ data }) => {
  const options = {
    ...baseColumnChartOptions,
    title: {
      text: "Transaksi - 48 Jam Terakhir",
    },
    xAxis: {
      categories: data.map((item) => item.hour),
      tickLength: 0,

      tickPositioner: function () {
        const lastIndex = this.categories.length - 1;
        return [0, lastIndex]; // ⬅️ PAKSA TICK UJUNG
      },

      labels: {
        formatter: function () {
          if (this.pos === 0) return "-48 j";
          if (this.pos === this.axis.categories.length - 1) return "Saat ini";
          return "";
        },
        style: {
          fontSize: "11px",
          color: "#434343",
        },
      },
    },
    yAxis: {
      min: 0,
      title: {
        text: "Jumlah Transaksi",
      },
    },
    series: [
      {
        name: "Transaksi",
        data: data.map((item) => item.value),
      },
    ],
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};

export default HourBarChart;
