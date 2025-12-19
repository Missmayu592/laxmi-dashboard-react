import React, { useState, useRef } from "react";
import ReactApexChart from "react-apexcharts";
import useTheme from "../../../hooks/use_theme/useTheme";
import { colors3 } from "../../../constants/colorConstants";
import html2canvas from 'html2canvas';
import ExcelJS from 'exceljs';
import { MdOutlineFileDownload } from "react-icons/md";
// import { downloadChart, downloadChart2 } from "../../download_chart/DownloadExcel";

// formatterUtils.js
export const dataLabelFormatter = (val) => {
    return `${val?.toFixed(1)}%`;
};

export const tooltipFormatter = (value, dataToShow) => {
    const total = dataToShow.reduce((acc, curr) => acc + curr, 0);
    if (total === 0) return `0.00%`;
    const percentage = (value / total) * 100;
    return `${percentage.toFixed(2)}%`;
};



const DonutChart = ({ chartQuestion, chartName, chartWidth, chartHeight, chartData, content, bgWhite, legends, showLabels, reduceMinHeight, download , showTooltip = true , showToolbar = true}) => {
    const { theme } = useTheme();
    const chartRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    const validChartData = Array.isArray(chartData) ? chartData : [];
    const dataToConfigure = validChartData.length > 0 && typeof validChartData[0] === 'object' ? validChartData[0] : null;
    const labelKey = dataToConfigure ? Object.keys(dataToConfigure)[0] : 'label';
    const valueKey = dataToConfigure ? Object.keys(dataToConfigure)[1] : 'value';
    const XYlabelKeys = dataToConfigure ? Object.keys(dataToConfigure) : [labelKey, valueKey];

    // Ensure that labels and data are always arrays and safe primitives
    const labelsToShow = validChartData.map((item) => {
        const v = item && item[labelKey];
        return v === undefined || v === null ? 'null' : String(v);
    });

    const dataToShow = validChartData.map((item) => {
        const v = item && item[valueKey];
        return typeof v === 'number' ? v : (v === undefined || v === null ? 0 : Number(v) || 0);
    });

    const [options] = useState({
        series: dataToShow,
        labels: labelsToShow,
        chart: {
            type: 'donut',
            height: 350,
            toolbar: {
                show: showToolbar,
                tools: { download: true },
                export: {
                    png: { filename: 'donut-chart' },
                    svg: { filename: 'donut-chart' },
                    csv: { filename: 'donut-chart-data' },
                },
            },
        },
        colors: [...colors3],
        dataLabels: {
            enabled: true,
            formatter: (val) => {
                const value = Number(val);
                return isNaN(value) ? "0%" : `${value.toFixed(1)}%`;
            },
            style: {
                fontSize: '10px',
                fontWeight: 500,
                colors: [theme === "dark" ? "#ECECEC" : "#000"],
            },
            dropShadow: { enabled: false },
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '70%',
                    labels: {
                        show: true,
                        value: {
                            show: true,
                            fontSize: '14px',
                            color: theme === "dark" ? "#ECECEC" : "#000",
                            formatter: (val) => {
                                const value = Number(val);
                                return isNaN(value) ? "0%" : `${value.toFixed(1)}%`;
                            },
                        },
                        total: {
                            show: true,
                            label: 'Total',
                            color: theme === "dark" ? "#ECECEC" : "#000",
                            formatter: (w) => {
                                const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                return Number(total).toFixed(1);
                            },
                        },
                    },
                },
            },
        },
        legend: {
            show: legends ?? false,
            position: 'bottom',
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
    });

    // const handleDownload = () => {
    //     downloadChart(chartRef, chartQuestion, chartName);
    // };


    return (


        <div

            data-testid="chart-testid"
            className={reduceMinHeight ? 'chart-min-height-wrapper' : ''}
            style={{
                background: bgWhite ? "#fff" : "transparent",
                borderRadius: 5,
                minWidth: '71%',
                maxWidth: 'fit-content'
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            
            <div style={{
                display: download ? "flex" : "none",
                alignItems: "center",
                justifyContent: "end",
                cursor: "pointer",
                padding: "5px",
                opacity: isHovered ? 1 : 0,
                transition: "opacity 0.3s ease",
                position: 'absolute', // Added
                top: '5px',          // Added
                right: '10px',         // Added
                zIndex: 10           // Added
            }}>
                {/* <span title='Download Excel' onClick={handleDownload} >
      <MdOutlineFileDownload size={20} />
    </span> */}
            </div>

            <div ref={chartRef}>
                <ReactApexChart
                    options={options}
                    series={dataToShow}
                    type="donut"
                    width={chartWidth}
                    height={chartHeight}
                />
            </div>
        </div>
    );
};

export default DonutChart;
