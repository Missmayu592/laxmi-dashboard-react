import React, { useRef, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import useTheme from '../../../hooks/use_theme/useTheme';
import { colors, colors5 } from '../../../constants/colorConstants';
import { FaDownload } from 'react-icons/fa';
import { MdOutlineFileDownload } from 'react-icons/md';
import { downloadChart, downloadChart2 } from '../../download_chart/DownloadExcel';

const MultiLine = ({ chartQuestion, chartName, chartWidth, chartHeight, content, chartData, xEllipse, bgWhite, legends, dataLabels, showLabels, reduceMinHeight, download }) => {
    const { theme } = useTheme();
    const safeChartData = Array.isArray(chartData) ? chartData : [];
    const firstRow = safeChartData.length > 0 && typeof safeChartData[0] === 'object' ? safeChartData[0] : null;
    const categoryKey = firstRow ? Object.keys(firstRow)[0] : 'category';
    const categories = safeChartData.map((item) => {
        const v = item && item[categoryKey];
        return v === undefined || v === null ? '' : String(v);
    });
    const XYlabelKeys = firstRow ? Object.keys(firstRow) : [categoryKey];

    // Handle nested data arrays safely
    const nestedDataSample = (safeChartData[0] && safeChartData[0].data && Array.isArray(safeChartData[0].data) && safeChartData[0].data[0]) ? safeChartData[0].data[0] : null;
    const YAXISLabel = nestedDataSample ? Object.keys(nestedDataSample)[1] : 'value';
    const labelKey = nestedDataSample ? Object.keys(nestedDataSample)[0] : 'label';
    const dataKey = nestedDataSample ? Object.keys(nestedDataSample)[1] : 'value';
    const chartRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    const transformData = (data) => {
        // Extract unique ProductGroups
        const productGroups = Array.from(
            new Set(data.flatMap(item => (item && Array.isArray(item.data) ? item.data.map(d => `${d[labelKey]}`) : [])))
        );

        // Build series for each ProductGroup
        const seriesToSet = productGroups.map(group => ({
            name: `${group}`,
            data: data.map(item => {
                const groupData = item && Array.isArray(item.data) ? item.data.find(d => `${d[labelKey]}` === `${group}`) : null;
                const val = groupData ? groupData[dataKey] : 0;
                return typeof val === 'number' ? val : (val === undefined || val === null ? 0 : Number(val) || 0);
            }),
        }));

        return { seriesToSet };
    };

    const { seriesToSet } = transformData(chartData);

    // const options = {
    //     chart: {
    //         height: 300,
    //         type: 'line',
    //         dropShadow: {
    //             enabled: false,
    //             color: '#000',
    //             top: 18,
    //             left: 7,
    //             blur: 10,
    //             opacity: 0.5,
    //         },
    //         zoom: {
    //             enabled: false,
    //         },
    //         toolbar: {
    //             show: false,
    //         },
    //     },
    //     colors: [...colors5],
    //     dataLabels: {
    //         enabled: false,
    //     },
    //     stroke: {
    //         curve: 'smooth',
    //         width: 3,
    //     },
    //     legend: {
    //         show: legends ? legends : false, // Hide the legend
    //     },
    //     title: {
    //         text: ' ',
    //         align: 'left',
    //     },
    //     grid: {
    //         row: {
    //             colors: ['transparent', 'transparent'], // alternating row colors
    //             opacity: 0.5,
    //         },
    //     },
    //     markers: {
    //         size: 1,
    //     },
    //     xaxis: {
    //         categories: categories,
    //         title: {
    //             text: showLabels ? XYlabelKeys[0] : "",
    //         },
    //         labels: {
    //             style: {
    //                 colors: theme === "dark" ? "white" : "black",
    //             },
    //             formatter: function (value) {
    //                 const valueToShow = String(value).substring(0, 3); // Truncated label
    //                 return `${xEllipse ? valueToShow : value}`; // Show truncated or full label
    //             },
    //             rotateAlways: true,
    //         },
    //         tooltip: {
    //             enabled: true, // Enable tooltips for x-axis labels
    //             formatter: function (val) {
    //                 return `${val}`; // Ensure full label is shown in tooltip
    //             },
    //         },
    //     },

    //     yaxis: {
    //         title: {
    //             text: showLabels ? YAXISLabel : "",
    //         },
    //         labels: {
    //             style: {
    //                 colors: theme == "dark" ? "white" : "black",
    //             },
    //         },
    //         min: 5,
    //     },
    // };


    const [options] = useState({
        series: seriesToSet, // ✅ direct data input (array of { name, data })
        chart: {
            type: 'line',
            height: 350,
            stacked: false,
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
                        filename: "multi-line-chart-data",
                        columnDelimiter: ",",
                        headerCategory: "Category",
                        headerValue: "Value",
                    },
                    svg: { filename: "multi-line-snapshot" },
                    png: { filename: "multi-line-chart" },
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

        colors: [...colors5], // ✅ mapped from your line chart version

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

        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth:
                    (categories?.length || 0) < 3
                        ? "20%"
                        : (categories?.length || 0) < 5
                            ? "40%"
                            : "30%",
                borderRadius: 3,
            },
        },

        xaxis: {
            type: "category",
            categories: categories || [],
            title: {
                text: showLabels ? XYlabelKeys?.[0] : "",
            },
            labels: {
                style: {
                    colors: theme === "dark" ? "white" : "black",
                    fontSize: "10px",
                    cssClass: "apexcharts-xaxis-label",
                },
                formatter: function (value) {
                    const truncated = String(value).substring(0, 3);
                    return `${xEllipse ? truncated : value}`;
                },
                rotate: 0,
                trim: true,
                hideOverlappingLabels: false,
                offsetY: 5,
            },
            tickPlacement: "between",
            tooltip: {
                enabled: true,
                formatter: function (val) {
                    return val;
                },
            },
        },

        yaxis: {
            title: {
                text: showLabels ? YAXISLabel || XYlabelKeys?.[1] : "",
            },
            labels: {
                style: {
                    colors: theme === "dark" ? "white" : "black",
                },
            },
            min: 5, // ✅ preserved from your line chart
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
            id="chart" style={{
                background: bgWhite ? "#fff" : "transparent",
                borderRadius: 5,
                minWidth: '71%',
                maxWidth: 'fit-content'
            }}>

            <div style={{
                display: download ? "flex" : "none",
                alignItems: "center",
                justifyContent: "end",
                cursor: "pointer",
                // position: "absolute",
                // right: "3px",
                // top: "3px",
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
                    series={seriesToSet}
                    type="line"
                    height={chartHeight || 300}
                    width={chartWidth || 400}
                />
            </div>
        </div>
    );
};

export default MultiLine;
