import React, { useState, useRef } from 'react';
import ReactApexChart from 'react-apexcharts';
import useTheme from '../../../hooks/use_theme/useTheme';
import { colors1 } from '../../../constants/colorConstants';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';
import { FaDownload } from 'react-icons/fa';
import { MdOutlineFileDownload } from 'react-icons/md';
import { downloadChart, downloadChart2 } from '../../download_chart/DownloadExcel';

const DoubleStackBar = ({ chartQuestion, chartName, chartWidth, chartHeight, columnWidth, chartData, content, xEllipse, bgWhite, legends, dataLabels, showLabels, reduceMinHeight, download }) => {
    const { theme } = useTheme();
    const chartRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);


    // Validate chartData and coerce into safe shape
    const validChartData = Array.isArray(chartData) && chartData.length > 0 ? chartData : [];

    // If no valid data provided, create safe defaults
    const firstRow = validChartData.length > 0 && typeof validChartData[0] === 'object' ? validChartData[0] : null;
    const labelKey = firstRow ? Object.keys(firstRow)[0] : 'label';
    const valueKeys = firstRow ? Object.keys(firstRow).slice(1) : ['value'];
    const XYlabelKeys = firstRow ? Object.keys(firstRow) : [labelKey, valueKeys[0]];

    // Generate labels for the x-axis as strings
    const labelsToShow = validChartData.map((item) => {
        const v = item && item[labelKey];
        return v === undefined || v === null ? '' : String(v);
    });

    // Generate series dynamically based on the value keys - THIS IS THE KEY FIX
    const seriesData = valueKeys.map((key) => ({
        name: String(key),
        data: validChartData.map((item) => {
            const v = item && item[key];
            return (typeof v === 'number') ? v : (v === undefined || v === null ? 0 : Number(v) || 0);
        }),
    }));



    const [options] = useState({
        series: seriesData, // ✅ FIX: Use seriesData directly with { name, data } structure
        chart: {
            type: 'bar',
            height: 350,
            stacked: true,
            toolbar: {
                show: true,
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
                        filename: "stacked-bar-chart-data",
                        columnDelimiter: ",",
                        headerCategory: "Category",
                        headerValue: "Value",
                    },
                    svg: {
                        filename: "stacked-bar-snapshot",
                    },
                    png: {
                        filename: "stacked-bar-chart",
                    }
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
        dataLabels: {
            enabled: false,
            style: {
                marginBottom: 2,
            },
        },
        responsive: [
            {
                breakpoint: 480,
                options: {},
            },
        ],
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: labelsToShow.length < 3 ? '20%' : labelsToShow.length < 5 ? '40%' : '30%',
                borderRadius: 3,
            },
        },
        xaxis: {
            title: {
                text: showLabels ? XYlabelKeys[0] : "",
            },
            type: 'category',
            categories: labelsToShow,
            labels: {
                style: {
                    colors: theme === "dark" ? "#ECECEC" : "black",
                    fontSize: '10px',
                    cssClass: 'apexcharts-xaxis-label',
                },
                formatter: function (value) {
                    return value;
                },
                rotate: 0,
                trim: true,
                hideOverlappingLabels: false,
                offsetY: 5,
            },
            tickPlacement: 'between',
            tooltip: {
                enabled: true,
                formatter: function (val) {
                    return val;
                },
            },
        },
        yaxis: {
            title: {
                text: showLabels ? XYlabelKeys[1] : "",
            },
            labels: {
                style: {
                    colors: theme === "dark" ? "#ECECEC" : "black",
                },
            },
        },
        legend: {
            show: legends ? legends : false,
        },
        fill: {
            opacity: 1,
        },
    });



    return (
        <div
            data-testid="chart-testid"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={reduceMinHeight ? 'chart-min-height-wrapper' : ''}
            style={{
                background: bgWhite ? "#fff" : "transparent",
                borderRadius: 5,
                minWidth: '71%',
                maxWidth: 'fit-content',
            }}>

            <div style={{
                display: download ? "flex" : "none",
                alignItems: "center",
                justifyContent: "end",
                cursor: "pointer",
                padding: "5px",
                opacity: isHovered ? 1 : 0,
                transition: "opacity 0.3s ease"
            }}>
                {/* <span title='Download Excel' onClick={() => downloadChart(chartRef, chartQuestion, chartName)} >
                    <MdOutlineFileDownload size={20} />
                </span> */}
            </div>

            <div ref={chartRef}>
                <ReactApexChart
                    options={options}
                    series={seriesData} // ✅ FIX: Pass seriesData directly with proper structure
                    type="bar"
                    width={chartWidth || 500}
                    height={chartHeight || 350}
                />
            </div>
        </div>
    );
};

export default DoubleStackBar;