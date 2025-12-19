import React, { useState, useRef } from "react";
import ReactApexChart from "react-apexcharts";
import useTheme from "../../../hooks/use_theme/useTheme";
import { colors1 } from "../../../constants/colorConstants";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { FaDownload, FaLessThanEqual } from "react-icons/fa";
import { MdOutlineFileDownload } from "react-icons/md";
// import {
//   downloadChart,
//   downloadChart2,
// } from "../../download_chart/DownloadExcel";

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
  showTooltip = true,
  showToolbar = true
}) => {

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
      stacked: false,
      toolbar: {
        show: showToolbar,
        offsetX: 0,
        offsetY: 0,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true,
        },
        export: {
          csv: {
            filename: "bar-chart-data",
            columnDelimiter: ",",
            headerCategory: "Category",
            headerValue: "Value",
          },
          svg: { filename: "bar-chart-snapshot" },
          png: { filename:  "bar-chart" },
        },
      },
      zoom: {
        enabled: false,
      },
      padding: {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      },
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

    title: {
      text: chartName,
      align: 'left',
      offsetX: 15,
      style: {
        fontSize: '14px',
        fontWeight: '500',
        color: '#333'
      }
    },

    xaxis: {
      categories: labelsToShow || [],
      title: { text: showLabels ? labelKey : "" },

      labels: {
        rotate: 0,
        trim: true,
        hideOverlappingLabels: false,
        style: {
          colors: theme === "dark" ? "white" : "black",
          fontSize: "11px",
        },
        formatter: function (value) {
          if (!value) return "";
          const str = value.toString();
          const maxChars = 30;
          if (str.length <= maxChars) return str;
          else if (str.length > 2)
            return str.substring(0, Math.max(2, maxChars)) + "..";
          else return str;
        },
      },
    },

    // ✅ CONDITIONAL TOOLTIP - Show only if showTooltip is true
    tooltip: {
      enabled: showTooltip,  // ✅ Control tooltip visibility here
      x: {
        show: showTooltip,   // ✅ Also control x-axis tooltip
        formatter: function (val, opts) {
          const index = opts.dataPointIndex;
          const fullLabel = opts.w.config.xaxis.categories[index];
          return fullLabel || val;
        },
      },
    },

    yaxis: {
      title: { text: showLabels ? valueKeys.join(", ") : "" },
      labels: {
        style: { colors: theme === "dark" ? "white" : "black" },
      },
    },

    fill: { opacity: 1 },

    legend: { show: legends || false },

    dataLabels: {
      enabled: false,
      style: { marginBottom: 2 },
    },

    responsive: [
      {
        breakpoint: 480,
        options: {},
      },
    ],
  },
});

  return (
    <div
      ref={chartRef}
      data-testid="chart-testid"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={reduceMinHeight ? "chart-min-height-wrapper" : ""}
      style={{
        background: bgWhite ? "#fff" : "transparent",
        borderRadius: 5,
        minWidth: "99%",
        maxWidth: "fit-content",
        position: "relative",
      }}
    >
    
      {/* Download button */}
      <div
        style={{
          display: download ? "flex" : "none",
          alignItems: "center",
          justifyContent: "end",
          cursor: "pointer",
          padding: "5px",
          opacity: isHovered ? 1 : 0,
          transition: "opacity 0.3s ease",
          position: 'absolute',
          top: '5px',
          right: '10px',
          zIndex: 10
        }}
      >
        {/* Download icon here */}
      </div>

      <div>
        <ReactApexChart
          options={chartState.options}
          series={chartState.series}
          type="bar"
          width={chartWidth || 700}
          height={chartHeight || 265}
        />
      </div>

    </div>
  );
};

export default BarChart;