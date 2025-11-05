import React, { useState, useRef } from "react";
import ReactApexChart from "react-apexcharts";
import useTheme from "../../../hooks/use_theme/useTheme";
import { colors3 } from "../../../constants/colorConstants";
import html2canvas from 'html2canvas';
import ExcelJS from 'exceljs';
import { MdOutlineFileDownload } from "react-icons/md";
import { downloadChart, downloadChart2 } from "../../download_chart/DownloadExcel";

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



const DonutChart = ({ chartQuestion, chartName, chartWidth, chartHeight, chartData, content, bgWhite, legends, showLabels, reduceMinHeight, download }) => {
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
                show: true,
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
            formatter: (val, opts) => {
                const name = opts.w.globals.labels[opts.seriesIndex];
                return `${val?.toFixed(1)}%`;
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
                            formatter: (val) => `${val?.toFixed(1)}%`,
                        },
                        total: {
                            show: true,
                            label: 'Total',
                            color: theme === "dark" ? "#ECECEC" : "#000",
                            formatter: (w) => {
                                const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                return total.toFixed(1);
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
            text: showLabels ? XYlabelKeys[0] : "",
            align: 'bottom',
            margin: 10,
            offsetY: 0,
            style: {
                fontSize: '16px',
                fontWeight: 600,
                color: theme === "dark" ? "#ECECEC" : "#000",
            }}
 
        });

    // // Download chart data as Excel
    // const downloadChartData = async () => {
    //     const chartElement = chartRef.current;

    //     if (chartElement) {
    //         // Capture chart as an image
    //         const canvas = await html2canvas(chartElement);
    //         const chartImage = canvas.toDataURL('image/png');

    //         // Create a new workbook and worksheet
    //         const workbook = new ExcelJS.Workbook();
    //         const worksheet = workbook.addWorksheet('Chart Data');

    //         // Add data to the worksheet
    //         worksheet.addRow([labelKey, ...validValueKey]);
    //         chartData.forEach((row) => {
    //             worksheet.addRow([row[labelKey], ...validValueKey.map((key) => row[key])]);
    //         });

    //         // Add the chart image to the worksheet
    //         const imageId = workbook.addImage({
    //             base64: chartImage,
    //             extension: 'png',
    //         });

    //         worksheet.addImage(imageId, {
    //             tl: { col: 0, row: chartData.length + 2 }, // Top-left position
    //             ext: { width: 500, height: 300 }, // Image size
    //         });

    //         // Set column widths for better visibility
    //         const columnWidths = [20, ...validValueKey.map(() => 15)];
    //         worksheet.columns = columnWidths.map((width) => ({ width }));

    //         // Download the Excel file
    //         const buffer = await workbook.xlsx.writeBuffer();
    //         const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    //         const link = document.createElement('a');
    //         link.href = URL.createObjectURL(blob);
    //         link.download = `${content || 'chart'}.xlsx`;
    //         document.body.appendChild(link);
    //         link.click();
    //         document.body.removeChild(link);
    //     }
    // };

    const handleDownload = () => {
        downloadChart(chartRef, chartQuestion, chartName);
    };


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
                transition: "opacity 0.3s ease"
            }}>
                <span title='Download Excel' onClick={handleDownload} >
                    <MdOutlineFileDownload size={20} />
                </span>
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
