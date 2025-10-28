import React, { useState, useRef } from 'react';
import ReactApexChart from 'react-apexcharts';
import { colors3 } from '../../../constants/colorConstants';
import { MdOutlineFileDownload } from 'react-icons/md'; // Import the download icon
import { downloadChart, downloadChart2 } from '../../download_chart/DownloadExcel';


export const percentageFormatter = (value, dataToShow) => {
    const total = dataToShow.reduce((acc, curr) => acc + curr, 0);
    const percentage = total === 0 ? 0 : (value / total) * 100;
    return `${percentage.toFixed(2)}%`;
};


const PieChart = ({ chartQuestion, chartName, chartData, chartWidth, chartHeight, bgWhite, showLabels, reduceMinHeight, download }) => {
    const chartRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    // Defensive guards: ensure chartData is an array of objects
    const safeChartData = Array.isArray(chartData) ? chartData : [];
    const dataToConfugure = safeChartData.length > 0 && typeof safeChartData[0] === 'object' ? safeChartData[0] : undefined;
    const labelKey = dataToConfugure ? Object.keys(dataToConfugure)[0] : '';
    const valueKey = dataToConfugure ? Object.keys(dataToConfugure)[1] : '';
    const labelsToShow = safeChartData.map((item) => {
        const v = item && item[labelKey];
        return (v === undefined || v === null) ? '' : String(v);
    });
    const dataToShow = safeChartData.map((item) => {
        const v = item && item[valueKey];
        return (typeof v === 'number') ? v : (v === undefined || v === null ? 0 : Number(v) || 0);
    });

    const options4 = {
        chart: {
            width: 200,
            height: 150,
            type: "pie",
        },
        colors: [...colors3],
        stroke: {
            width: 0, // Removes the borders of the donut chart segments
        },
        labels: labelsToShow || [],
        title: {
            text: labelKey,
            align: 'center',
        },
        responsive: [
            {
                breakpoint: 480,
                options: {
                    chart: {
                        width: 200,
                    },
                    legend: {
                        position: "bottom",
                    },
                },
            },
        ],
        tooltip: {
            y: {
                formatter: (value) => percentageFormatter(value, dataToShow),
            },
        },
    };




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
                position: 'relative',
            }}
        >
            {/* Download Button */}
            <div style={{
                display: download ? "flex" : "none",
                alignItems: "center",
                justifyContent: "end",
                cursor: "pointer",
                // position: "absolute",
                // top: 10,
                // right: 10,
                padding: "5px",
                opacity: isHovered ? 1 : 0,
                transition: "opacity 0.3s ease"
            }}>
                <span title='Download Excel' onClick={() => downloadChart2(chartRef, chartQuestion, chartName)} >
                    <MdOutlineFileDownload size={20} />
                </span>
            </div>

            <div ref={chartRef}>
                <ReactApexChart
                    options={options4}
                    series={dataToShow || []}
                    type="pie"
                    width={chartWidth || 500}
                    height={chartHeight || 250}
                />
            </div>
        </div>
    );
};

export default PieChart;
