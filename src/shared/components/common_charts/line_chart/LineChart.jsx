import React, { useRef, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import useTheme from '../../../hooks/use_theme/useTheme';
import {  colors4 } from '../../../constants/colorConstants';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';
import { FaDownload } from 'react-icons/fa';
import { MdOutlineFileDownload } from 'react-icons/md';
import { downloadChart } from '../../download_chart/DownloadExcel';
const LineChart = ({ chartQuestion, chartData, chartWidth, chartHeight, chartName, xEllipse, bgWhite, dataLabels, legends, showLabels, reduceMinHeight, download , showTooltip=true , showToolbar = true}) => {
    const { theme } = useTheme();
    const chartRef = useRef(null);

    const safeChartData = Array.isArray(chartData) ? chartData : [];
    const dataToConfugure = safeChartData.length > 0 && typeof safeChartData[0] === 'object' ? safeChartData[0] : undefined;
    const labelKey = dataToConfugure ? Object.keys(dataToConfugure)[0] : '';
    const valueKey = dataToConfugure ? Object.keys(dataToConfugure)[1] : '';
    const XYlabelKeys = safeChartData.length > 0 && typeof safeChartData[0] === 'object' ? Object.keys(safeChartData[0]) : [];
    const labelsToShow = safeChartData.map((item) => {
        const v = item && item[labelKey];
        return (v === undefined || v === null) ? '' : String(v);
    });
    const dataToShow = safeChartData.map((item) => {
        const v = item && item[valueKey];
        return (typeof v === 'number') ? v : (v === undefined || v === null ? 0 : Number(v) || 0);
    });
    const [isHovered, setIsHovered] = useState(false);

    // const chartContent = {
    //     series: [
    //         {
    //             name: valueKey,
    //             data: dataToShow,
    //         },
    //     ],
    //     options: {
    //         chart: {
    //             height: 350,
    //             type: 'line',
    //             zoom: {
    //                 enabled: false,
    //             },
    //             toolbar: {
    //                 show: false,
    //             },
    //         },
    //         colors: [...colors4],
    //         dataLabels: {
    //             enabled: dataLabels ? dataLabels : false,
    //         },
    //         stroke: {
    //             curve: 'smooth',
    //             width: 3,
    //         },
    //         grid: {
    //             row: {
    //                 colors: ['transparent', 'transparent'], // takes an array which will be repeated on columns
    //                 opacity: 0.5,
    //             },
    //         },
    //         xaxis: {
    //             title: {
    //                 text: showLabels ? XYlabelKeys[0] : "",
    //             },
    //             categories: labelsToShow || [],
    //             labels: {
    //                 style: {
    //                     colors: theme == "dark" ? "white" : "black",
    //                 },
    //                 formatter: function (value) {
    //                     const foruLengthVal = `${value}`?.length === 4;
    //                     const valueToShow = foruLengthVal ? value : String(value).substring(0, 3) + "";
    //                     return `${xEllipse ? valueToShow : value}`;
    //                 },
    //                 rotateAlways: true,
    //             },
    //             tooltip: {
    //                 enabled: true,
    //                 formatter: function (val) {
    //                     return val;
    //                 },
    //             },
    //         },
    //         yaxis: {
    //             title: {
    //                 text: showLabels ? XYlabelKeys[1] : "",
    //             },
    //             tickAmount: 3,
    //             labels: {
    //                 style: {
    //                     colors: theme == "dark" ? "white" : "black",
    //                 },
    //             },
    //         },
    //         legend: {
    //             show: legends ? legends : false,
    //         },
    //     },
    // };
    const chartContent = {
        series: [
            {
                name: XYlabelKeys?.[1] || "Value",
                data: dataToShow || [],
            },
        ],
        options: {
            chart: {
                height: 350,
                type: "line",
                zoom: { enabled: false },
                toolbar: {
                    show: showToolbar,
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
                            filename: "line-chart-data",
                            columnDelimiter: ",",
                            headerCategory: "Category",
                            headerValue: "Value",
                        },
                        svg: {
                            filename: "line-chart",
                        },
                        png: {
                            filename: "line-chart",
                        },
                    },
                },
            },

            colors: [...colors4],

            dataLabels: {
                enabled: dataLabels ? dataLabels : false,
                style: { marginBottom: 2 },
            },

            stroke: {
                curve: "smooth",
                width: 3,
            },

            grid: {
                row: {
                    colors: ["transparent", "transparent"],
                    opacity: 0.5,
                },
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
                title: {
                    text: showLabels ? XYlabelKeys?.[0] : "",
                },
                categories: labelsToShow || [],
                labels: {
                    style: {
                        colors: theme === "dark" ? "#ECECEC" : "black",
                        fontSize: "10px",
                    },
                    formatter: function (value) {
                        const isFourDigit = `${value}`?.length === 4;
                        const valueToShow = isFourDigit
                            ? value
                            : String(value).substring(0, 3);
                        return `${xEllipse ? valueToShow : value}`;
                    },
                    rotateAlways: true,
                    offsetY: 5,
                    trim: true,
                    hideOverlappingLabels: false,
                },
            },

            yaxis: {
                title: {
                    text: showLabels ? XYlabelKeys?.[1] : "",
                },
                tickAmount: 3,
                labels: {
                    style: {
                        colors: theme === "dark" ? "#ECECEC" : "black",
                    },
                },
            },

            tooltip: {
                enabled: showTooltip,
                shared: true,
                intersect: false,
                y: {
                    formatter: function (val) {
                        return `${val}`;
                    },
                },
            },

            legend: {
                show: legends ? legends : false,
            },
        }

    };

    return (
        <div
            data-testid="chart-testid"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={reduceMinHeight ? 'chart-min-height-wrapper' : ''}
            style={{ background: bgWhite ? "#fff" : "transparent", borderRadius: 5, minWidth: '71%', maxWidth: 'fit-content' }}>
      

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
                    options={chartContent.options}
                    series={chartContent.series}
                    type="line"
                    width={chartWidth || 500}
                    height={chartHeight || 250}
                />
            </div>
        </div>
    );
};

export default LineChart;