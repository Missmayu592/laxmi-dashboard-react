import React, { useState, useRef } from "react";
import ReactApexChart from "react-apexcharts";
import useTheme from "../../../hooks/use_theme/useTheme";
import { colors1 } from "../../../constants/colorConstants";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { FaDownload } from "react-icons/fa";
import { MdOutlineFileDownload } from "react-icons/md";
import {
  downloadChart,
  downloadChart2,
} from "../../download_chart/DownloadExcel";

const BarChart = ({
  chartQuestion,
  chartData,
  columnWidth,
  chartWidth,
  chartHeight,
  chartName,
  xEllipse,
  bgWhite,
  showLabels,
  legends,
  reduceMinHeight,
  download,
}) => {
  console.log("chartData in barchart", chartData);
  console.log("chartName in bar chart", chartName);
  const { theme } = useTheme();
  const chartRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  // Defensive guards: ensure chartData is an array of objects
  const safeChartData = Array.isArray(chartData) ? chartData : [];
  const firstRow =
    safeChartData.length > 0 && typeof safeChartData[0] === "object"
      ? safeChartData[0]
      : {};
  const labelKey = Object.keys(firstRow)[0];
  const valueKeys = Object.keys(firstRow).slice(1);

  const labelsToShow = safeChartData.map((item) => {
    const v = item && item[labelKey];
    return v === undefined || v === null ? "NA" : String(v);
  });

  const seriesData = valueKeys.map((key) => ({
    name: key,
    data: safeChartData.map((item) => {
      const v = item && item[key];
      return typeof v === "number"
        ? v
        : v === undefined || v === null
        ? 0
        : Number(v) || 0;
    }),
  }));

  const [chartState] = useState({
    series: seriesData,
    options: {
      chart: {
        type: "bar",
        height: 350,
        toolbar: { show: false },
      },
      colors: [...colors1],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth:
            labelsToShow?.length < 3
              ? "20%"
              : labelsToShow?.length < 5
              ? "40%"
              : "30%",
          endingShape: "rounded",
          borderRadius: 3,
        },
      },
      xaxis: {
        categories: labelsToShow || [],
        title: { text: showLabels ? labelKey : "" },
        //     labels: {
        //         style: { colors: theme === "dark" ? "white" : "black" }, rotateAlways: true,
        //     },
        // },
        // ==================== CHANGES ARE HERE ====================
        labels: {
          rotate: 0,
          trim: true,
          hideOverlappingLabels: false,
          style: {
            colors: theme === "dark" ? "white" : "black",
            fontSize: "11px",
          },
          formatter: function (value) {
            // handle undefined, null, or non-string cases safely
            if (!value) return "";

            const str = value.toString();
            const maxChars = 30; // adjust this based on chart width

            // always show at least 2 characters, even if very short
            if (str.length <= maxChars) {
              return str;
            } else if (str.length > 2) {
              return str.substring(0, Math.max(2, maxChars)) + "..";
            } else {
              return str; // fallback for edge cases
            }
          },
        },

        // ================== END OF CHANGES ======================
      },

      // ✅ TOOLTIP TO SHOW FULL LABEL ON HOVER
      tooltip: {
        x: {
          show: true,
          formatter: function (val, opts) {
            // ✅ Correct way to access full label for the hovered bar
            const index = opts.dataPointIndex;
            const fullLabel = opts.w.config.xaxis.categories[index];
            return fullLabel || val;
          },
        },
      },
      yaxis: {
        title: { text: showLabels ? valueKeys.join(", ") : "" },
        labels: { style: { colors: theme === "dark" ? "white" : "black" } },
      },
      fill: { opacity: 1 },
      legend: { show: legends || false },
      dataLabels: {
        enabled: false,
      },
    },
  });

  console.log("chartRef.current", chartRef.current);

  const handleDownload = () => {
    downloadChart2(chartRef, chartQuestion, chartName);
  };

  return (
    <div
      ref={chartRef}
      data-testid="chart-testid"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={reduceMinHeight ? "chart-min-height-wrapper" : ""}
      s
      style={{
        background: bgWhite ? "#fff" : "transparent",
        borderRadius: 5,
        minWidth: "99%",
        maxWidth: "fit-content",
        position: "relative",
      }}
    >
      <div
        style={{
          display: download ? "flex" : "none",
          alignItems: "center",
          justifyContent: "end",
          cursor: "pointer",
          // position: "absolute",
          // right: "0px",
          // top: "-12px",
          padding: "5px",
          opacity: isHovered ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      >
        <span title="Download Excel" onClick={handleDownload}>
          <MdOutlineFileDownload size={20} />
        </span>
      </div>

      <div>
        <ReactApexChart
          options={chartState.options}
          series={chartState.series}
          type="bar"
          width={chartWidth || 700}
          height={chartHeight || 250}
        />
      </div>
    </div>
  );
};

export default BarChart;
