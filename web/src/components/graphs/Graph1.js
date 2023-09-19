import * as React from "react";
import { BarPlot } from "@mui/x-charts/BarChart";
import { ChartContainer } from "@mui/x-charts/ChartContainer";
import { ChartsXAxis } from "@mui/x-charts/ChartsXAxis";

const series = [
  {
    type: "bar",
    stack: "",
    yAxisKey: "eco",
    data: [2, 5, 3, 4],
  },
  {
    type: "bar",
    stack: "",
    yAxisKey: "eco",
    data: [5, 6, 2, 8],
  },
];

export function Graph1() {
  return (
    <ChartContainer
      series={series}
      width={400}
      height={400}
      xAxis={[
        {
          id: "studies",
          data: ["2020-06", "2018-26", "2021-07", "2018-22"],
          scaleType: "band",
          valueFormatter: (value) => value.toString(),
        },
      ]}
      yAxis={[
        {
          id: "eco",
          scaleType: "linear",
        },
        {
          id: "pib",
          scaleType: "log",
        },
      ]}
    >
      <BarPlot />
      <ChartsXAxis
        label="Studies (ordered & delivered)"
        position="bottom"
        axisId="studies"
      />
    </ChartContainer>
  );
}
