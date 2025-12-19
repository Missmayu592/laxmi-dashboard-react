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
  download,
  showTooltip = true,
  showToolbar = true
}) => {
 
  const { theme } = useTheme();
  const chartRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
 
  // -------------------------------------------------------------
  // ✅ FIXED — FULL PIVOT DATA TRANSFORMER
  // -------------------------------------------------------------
  const transformData = (data) => {
    if (!Array.isArray(data) || data.length === 0) {
      return { categories: [], seriesToSet: [] };
    }
 
    // Extract months (x-axis)
    const categories = data.map(row => row.month);
 
    // Extract region keys (all except 'month')
    const regionKeys = Object.keys(data[0]).filter(key => key !== "month");
 
    // Build Apex series per region
    const seriesToSet = regionKeys.map(region => ({
      name: region,
      data: data.map(row => Number(row[region]) || 0)
    }));
 
    return { categories, seriesToSet };
  };
 
  const { categories, seriesToSet } = transformData(chartData || []);
 
  // -------------------------------------------------------------
  // Optional Dual Axis logic (if needed)
  // -------------------------------------------------------------
  const dualYAxis = seriesToSet.some((s) => s.name.toLowerCase().includes("count"));
 
  const yaxisConfig = dualYAxis
    ? [
        {
          title: { text: 'Value' },
          labels: { style: { colors: theme === "dark" ? "white" : "black" } }
        },
        {
          opposite: true,
          title: { text: 'Count' },
          labels: { style: { colors: theme === "dark" ? "white" : "black" } }
        }
      ]
    : [
        {
          title: { text: 'Value' },
          labels: { style: { colors: theme === "dark" ? "white" : "black" } }
        }
      ];
 
  // -------------------------------------------------------------
  // ApexChart Options
  // -------------------------------------------------------------
  const options = {
   chart: {
  type: "line",
  height: chartHeight || 350,
  stacked: false,
  zoom: { enabled: false },
  toolbar: {
    show: showToolbar,
    tools: {
      download: true,
      selection: false,
      zoom: false,
      zoomin: false,
      zoomout: false,
      pan: false,
      reset: false
    }
  }
},

    colors: [...colors5],
 
    dataLabels: { enabled: dataLabels ? dataLabels : false },
 
    stroke: { curve: "smooth", width: 3 },
 
    markers: { size: 2 },
 
    legend: {
      // show: legends !== undefined ? legends : true,
      // position: "top",
      show:false
      // horizontalAlign: "center"
    },
 
    xaxis: {
      type: "category",
      categories: categories,
      title: { text: showLabels ? "Month" : "" },
      labels: {
        style: {
          colors: theme === "dark" ? "white" : "black",
          fontSize: "10px"
        },
        rotate: -45,
        formatter: (value) => {
          const v = String(value);
          return xEllipse ? v.substring(0, 3) : v;
        }
      }
    },
 
    yaxis: yaxisConfig,
 
    tooltip: {
     enabled: showTooltip,
      intersect: false,
      y: { formatter: (val) => (val != null ? val.toFixed(2) : val) }
    },
 
    grid: {
      borderColor: theme === "dark" ? "#555" : "#eee",
      strokeDashArray: 3
    }
  };
 
 return (
  <div
    data-testid="chart-testid"
    onMouseEnter={() => setIsHovered(true)}
    onMouseLeave={() => setIsHovered(false)}
    className={reduceMinHeight ? "chart-min-height-wrapper" : ""}
    id="chart"
    style={{
      background: bgWhite ? "#fff" : "transparent",
      borderRadius: 5,
      minWidth: "71%",
      maxWidth: "fit-content",
      position: "relative"    
    }}
  >
 

    <div ref={chartRef} style={{ position: "relative" }}>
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
 
 