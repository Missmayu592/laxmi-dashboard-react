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

    // --- NEW LOGIC TO HANDLE BOTH DATA FORMATS ---

    let labelsToShow;
    let seriesData;
    let XYlabelKeys = ['label', 'value']; // Safe defaults

    // Check if chartData is in the new "ApexCharts-ready" format
    // i.e., [{ PrimaryCategory: [...], Series: [...] }]
    const isApexFormat = Array.isArray(chartData) &&
                         chartData.length > 0 &&
                         chartData[0] &&
                         chartData[0].hasOwnProperty('PrimaryCategory') &&
                         chartData[0].hasOwnProperty('Series');

    if (isApexFormat) {
        // --- 1. NEW PATH ---
        // Data is ALREADY in the correct format. Just extract it.
        const data = chartData[0]; // Get the first object in the array
        labelsToShow = Array.isArray(data.PrimaryCategory) ? data.PrimaryCategory.map(String) : [];
        seriesData = Array.isArray(data.Series) ? data.Series : [];
        
        // Set labels if needed
        if (showLabels) {
            XYlabelKeys = ["Category", "Total Value"]; // Set sensible defaults
        }

    } else {
        // --- 2. ORIGINAL PATH ---
        // Data is in the "wide" format. Use the original logic.
        // This keeps your other charts from breaking.
        const validChartData = Array.isArray(chartData) && chartData.length > 0 ? chartData : [];
        const firstRow = validChartData.length > 0 && typeof validChartData[0] === 'object' ? validChartData[0] : null;
        const labelKey = firstRow ? Object.keys(firstRow)[0] : 'label';
        const valueKeys = firstRow ? Object.keys(firstRow).slice(1) : ['value'];
        XYlabelKeys = firstRow ? Object.keys(firstRow) : [labelKey, valueKeys[0]];

        labelsToShow = validChartData.map((item) => {
            const v = item && item[labelKey];
            return v === undefined || v === null ? '' : String(v);
        });

        seriesData = valueKeys.map((key) => ({
            name: String(key),
            data: validChartData.map((item) => {
                const v = item && item[key];
                return (typeof v === 'number') ? v : (v === undefined || v === null ? 0 : Number(v) || 0);
            }),
        }));
    }

    // --- END OF NEW LOGIC ---


    // The rest of your component logic stays the same.
    // It now uses the `labelsToShow` and `seriesData` variables,
    // which are correctly populated by the logic above.

    const [options] = useState({
        // NOTE: ApexCharts will use the `series` prop on the component first.
        // This `series` key inside `options` acts as an initial default.
        series: seriesData, 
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
                text: showLabels ? XYlabelKeys[0] : "",
            },
            type: 'category',
            // Use the `labelsToShow` variable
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
                    // Pass the correct `seriesData`
                    series={seriesData} 
                    type="bar"
                    width={chartWidth || 500}
                    height={chartHeight || 350}
                />
            </div>
        </div>
    );
};

export default DoubleStackBar;