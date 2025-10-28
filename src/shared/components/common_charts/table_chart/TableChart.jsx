import React, { useState, useEffect } from 'react';
import { FaArrowLeft, FaArrowRight, FaStepBackward, FaStepForward, FaDownload, FaEye } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import Styles from './TableChart.module.css';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';
import { MdOutlineFileDownload } from 'react-icons/md';
import Show from '../../show/Show';
import { useNavigate } from 'react-router-dom';
import { downloadChart2 } from '../../download_chart/DownloadExcel';

const TableChart = ({ chartQuestion, chartName, chartData, chartDescription, height, downloadOption }) => {
    const navigate = useNavigate();
    const [columns, setColumns] = useState([]);
    const [rowData, setRowData] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;
    useEffect(() => {
        if (chartData && chartData.length > 0) {
            const columnNames = Object.keys(chartData[0]);
            setColumns(columnNames);
            setRowData(chartData);
        }
    }, [chartData]);

    const filteredData = rowData.filter((row) =>
        columns.some((col) => row[col]?.toString().toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const paginateData = filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

    const totalPages = Math.ceil(filteredData.length / rowsPerPage);

    const handlePagination = (pageNum) => {
        if (pageNum >= 1 && pageNum <= totalPages) {
            setCurrentPage(pageNum);
        }
    };


    if (!chartData || chartData.length === 0) {
        return (
            <div className="table-container">
                <div className="no-data-placeholder">No data available</div>
            </div>
        );
    }


    return (
        <div style={{ height: `${height}vh` }} className={Styles["table-container"]}>
            {/* Search bar can be uncommented if needed */}
            <div className={Styles["table-wrapper"]}>
                <Show when={downloadOption}>
                    <div className={Styles["download-btn"]}>
                        <span title='Download Excel' onClick={() => downloadChart2(chartQuestion, chartName)} >
                            <MdOutlineFileDownload size={20} />
                        </span>
                    </div>
                </Show>

                <table className={Styles["table"]}>
                    <thead>
                        <tr>
                            {columns.map((col, index) => (
                                <th style={{ textAlign: col === "Action" ? 'center' : 'left' }} key={index} className={Styles["table-header"]}>{col}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paginateData.length > 0 ? (
                            paginateData.map((row, rowIndex) => {
                                return (
                                    <tr key={rowIndex} className={rowIndex % 2 === 0 ? Styles.even : Styles.odd}>
                                        {columns.map((col, colIndex) => {
                                            console.log("row", row)
                                            return (
                                                <td
                                                    key={colIndex}
                                                    className={Styles["table-data"]}
                                                    style={{ textAlign: col === "Action" ? 'center' : 'left' }}
                                                >
                                                    {col === "Action" ? (
                                                        <FaEye
                                                            data-testid={`action${rowIndex}`}
                                                            style={{ cursor: 'pointer' }}
                                                            onClick={() =>
                                                                navigate("/main/admin/user-activity", { state: { rowData: row } })
                                                            }
                                                        />
                                                    ) : (
                                                        row[col]
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className={Styles["no-data-placeholder"]}>
                                    No data to display
                                </td>
                            </tr>
                        )}

                    </tbody>
                </table>
            </div>

            <div className={Styles["pagination"]}>
                <button
                    onClick={() => handlePagination(1)}
                    disabled={currentPage === 1}
                    title="First Page"
                >
                    <FaStepBackward />
                </button>
                <button
                    onClick={() => handlePagination(currentPage - 1)}
                    disabled={currentPage === 1}
                    title="Previous Page"
                >
                    <FaArrowLeft />
                </button>
                <span>
                    Page {currentPage} of {totalPages}
                </span>
                <button
                    onClick={() => handlePagination(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    title="Next Page"
                >
                    <FaArrowRight />
                </button>
                <button
                    data-testid="last-page"
                    onClick={() => handlePagination(totalPages)}
                    disabled={currentPage === totalPages}
                    title="Last Page"
                >
                    <FaStepForward />
                </button>
            </div>
        </div >
    );
};

export default TableChart;
