import React, { useRef, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import useTheme from '../../../hooks/use_theme/useTheme';
import { colors5 } from '../../../constants/colorConstants';
import { MdOutlineFileDownload } from 'react-icons/md';
import { downloadChart } from '../../download_chart/DownloadExcel';
 
const MultiLine = ({
  chartQuestion,
  chartName,
  chartWidth,
  chartHeight,
  content,
  chartData,
  xEllipse,
  bgWhite,
  legends,
  dataLabels,
  showLabels,
  reduceMinHeight,
  download
}) => {
  const { theme } = useTheme();
  const chartRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
 
  // ✅ Step 1: Transform backend response into Apex format
  const transformData = (data) => {
    if (!Array.isArray(data)) return { categories: [], seriesToSet: [] };
 
    // Extract all months from first series
    const firstSeries = data[0];
    const categories =
      firstSeries && Array.isArray(firstSeries.data)
        ? firstSeries.data.map((d) => d.month)
        : [];
 
    // Build Apex series
    const seriesToSet = data.map((series) => {
      const seriesName = series.series_name || "Series";
      const values = Array.isArray(series.data)
        ? series.data.map((point) => {
            // Find numeric value
            const key = Object.keys(point).find(
              (k) => k !== "month" && typeof point[k] === "number"
            );
            return key ? point[key] : 0;
          })
        : [];
      return { name: seriesName, data: values };
    });
 
    return { categories, seriesToSet };
  };
 
  const { categories, seriesToSet } = transformData(chartData || []);
 
  // ✅ Step 2: Optional dual y-axis (ROI vs Count)
  // Automatically detect if "count_observations" exists
  const dualYAxis = seriesToSet.some(
    (s) => s.name.toLowerCase().includes("count")
  );
 
  const yaxisConfig = dualYAxis
    ? [
        {
          title: { text: 'ROI (%)' },
          labels: {
            style: { colors: theme === "dark" ? "white" : "black" },
          },
        },
        {
          opposite: true,
          title: { text: 'Count of Observations' },
          labels: {
            style: { colors: theme === "dark" ? "white" : "black" },
          },
        },
      ]
    : [
        {
          title: { text: 'ROI (%)' },
          labels: {
            style: { colors: theme === "dark" ? "white" : "black" },
          },
        },
      ];
 
  // ✅ Step 3: Build Apex options
  const options = {
    chart: {
      type: 'line',
      height: chartHeight || 350,
      stacked: false,
      zoom: { enabled: false },
      toolbar: {
        show: true,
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
            filename: "multi-line-chart-data",
            columnDelimiter: ",",
            headerCategory: "Month",
            headerValue: "Value",
          },
          svg: { filename: "multi-line-snapshot" },
          png: { filename: "multi-line-chart" },
        },
      },
    },
 
    colors: [...colors5],
    dataLabels: {
      enabled: dataLabels ? dataLabels : false,
    },
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    markers: {
      size: 2,
    },
    legend: {
      show: legends ? legends : true,
      position: 'top',
      horizontalAlign: 'center',
    },

    title: {
  text: chartName, // This displays "gpt-5-mini"
  align: 'left',
  
  // This is the equivalent of 'left: 15px'
  offsetX: 15, 

  style: {
    // These styles were already correct
    fontSize: '14px',
    fontWeight: '500',
    color: '#333'
  }
},
 
    xaxis: {
      type: 'category',
      categories: categories,
      title: { text: showLabels ? 'Month' : '' },
      labels: {
        style: {
          colors: theme === "dark" ? "white" : "black",
          fontSize: '10px',
        },
        rotate: -45,
        formatter: (value) => {
          const v = String(value);
          return xEllipse ? v.substring(0, 3) : v;
        },
      },
      tooltip: { enabled: true },
    },
 
    yaxis: yaxisConfig,
 
    tooltip: {
      shared: true,
      intersect: false,
      x: { show: true },
      y: {
        formatter: (val) => (val != null ? val.toFixed(2) : val),
      },
    },
 
    grid: {
      borderColor: theme === "dark" ? "#555" : "#eee",
      strokeDashArray: 3,
    },
  };
 
  // ✅ Step 4: Assign count_observations to right Y-axis (if dual)
  if (dualYAxis) {
    seriesToSet.forEach((s) => {
      if (s.name.toLowerCase().includes("count")) s.yAxisIndex = 1;
    });
  }
 
  return (
    <div
      data-testid="chart-testid"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={reduceMinHeight ? 'chart-min-height-wrapper' : ''}
      id="chart"
      style={{
        background: bgWhite ? "#fff" : "transparent",
        borderRadius: 5,
        minWidth: '71%',
        maxWidth: 'fit-content',
      }}
    >
     
  {/* 3. Position the download div in the top-right corner */}
  <div
    style={{
      display: download ? "flex" : "none",
      alignItems: "center",
      justifyContent: "end",
      cursor: "pointer",
      padding: "5px",
      opacity: isHovered ? 1 : 0,
      transition: "opacity 0.3s ease",
      position: 'absolute', // <-- Add this
      top: '5px',          // <-- Add this
      right: '10px',         // <-- Add this
      zIndex: 10           // <-- Add this
    }}
  >
    {/* <span title="Download Excel" onClick={handleDownload}>
      <MdOutlineFileDownload size={20} />
    </span> */}
  </div>
 
      <div ref={chartRef}>
        <ReactApexChart
          options={options}
          series={seriesToSet}
          type="line"
          height={chartHeight || 350}
          width={chartWidth || "100%"}
        />
      </div>
    </div>
  );
};
 
export default MultiLine;