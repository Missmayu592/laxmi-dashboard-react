import React, { useState, useEffect, useRef } from 'react';
import { FaArrowLeft, FaArrowRight, FaStepBackward, FaStepForward } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import Styles from './TableChart.module.css';
import Show from '../../show/Show';
import { RxHamburgerMenu } from "react-icons/rx";

const TableChart = ({ chartName, chartData, height, downloadOption }) => {
  const tableRef = useRef(null);
  const [columns, setColumns] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showMenu, setShowMenu] = useState(false);
  const rowsPerPage = 10;

  useEffect(() => {
    if (chartData?.length > 0) {
      setColumns(Object.keys(chartData[0]));
      setRowData(chartData);
    }
  }, [chartData]);

  const paginateData = rowData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const totalPages = Math.ceil(rowData.length / rowsPerPage);

  const handlePagination = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) setCurrentPage(pageNum);
  };

  // ----- ALL ROWS EXPORT -----
  const allRows = [...rowData];

  // ----- DOWNLOAD: Excel -----
  const downloadExcel = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(allRows);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, `${chartName || "table"}_report.xlsx`);
    setShowMenu(false);
  };

  // ----- DOWNLOAD: SVG -----
 const downloadSVG = () => {
  const menu = document.getElementById("table-download-menu");
  if (menu) menu.style.display = "none";

  // 🔹 build a full table using allRows (not only paginated)
  const wrapper = document.createElement("div");
  wrapper.style.fontFamily = "Arial, sans-serif";
  wrapper.innerHTML = `<h2 style="margin:0 0 18px 0; font-size:22px; font-weight:600;">${chartName || ""}</h2>`;

  const fullTable = document.createElement("table");
  fullTable.innerHTML = "<thead><tr>" + columns.map(c => `<th>${c}</th>`).join("") + "</tr></thead>";
  const body = document.createElement("tbody");
  allRows.forEach(r => {
    const tr = document.createElement("tr");
    columns.forEach(c => {
      const td = document.createElement("td");
      td.innerText = r[c];
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
  fullTable.appendChild(body);
  wrapper.appendChild(fullTable);

  const serialized = new XMLSerializer().serializeToString(wrapper);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${fullTable.offsetWidth}" height="${fullTable.offsetHeight + 100}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml">${serialized}</div>
      </foreignObject>
    </svg>`;

  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${chartName || "table"}_report.svg`;
  a.click();

  if (menu) menu.style.display = "block";
  setShowMenu(false);
};

  // ----- DOWNLOAD: PNG (dropdown hidden during export) -----
const downloadPNG = async () => {
  const menu = document.getElementById("table-download-menu");
  if (menu) menu.style.display = "none";

  // 🔹 build a temporary table containing ALL ROWS instead of the paginated one
  const exportWrapper = document.createElement("div");
  exportWrapper.style.padding = "20px";
  exportWrapper.style.background = "white";
  exportWrapper.style.fontFamily = "Arial, sans-serif";
  exportWrapper.style.display = "inline-block";

  const title = document.createElement("h2");
  title.innerText = chartName || "";
  title.style.margin = "0 0 18px 0";
  title.style.fontSize = "22px";
  title.style.fontWeight = "600";
  exportWrapper.appendChild(title);

  const fullTable = document.createElement("table");
  fullTable.innerHTML = "<thead><tr>" + columns.map(c => `<th>${c}</th>`).join("") + "</tr></thead>";
  const body = document.createElement("tbody");
  allRows.forEach(r => {
    const tr = document.createElement("tr");
    columns.forEach(c => {
      const td = document.createElement("td");
      td.innerText = r[c];
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
  fullTable.appendChild(body);
  exportWrapper.appendChild(fullTable);

  document.body.appendChild(exportWrapper);

  const canvas = await html2canvas(exportWrapper, { scale: 2, backgroundColor: "#fff" });
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = `${chartName || "table"}_report.png`;
  a.click();

  document.body.removeChild(exportWrapper);
  if (menu) menu.style.display = "block";
  setShowMenu(false);
};

  if (!chartData?.length)
    return <div className={Styles["no-data-placeholder"]}>No data available</div>;

  return (
    <div className={Styles["table-container"]} style={{ height: `${height}vh` }} ref={tableRef}>
      <div className={Styles["table-wrapper"]} style={{ position: "relative" }}>

        <table className={Styles["table"]}>
          <thead>
            <tr>
              {columns.map((col, i) => (
                <th key={i} className={Styles["table-header"]} style={{ position: "relative" }}>
                  {col}

                  {/* DOWNLOAD MENU ICON */}
                  {i === 0 && downloadOption && (
                    <span
                      onClick={() => setShowMenu(!showMenu)}
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "10px",
                        cursor: "pointer",
                      }}
                    >
                      <RxHamburgerMenu size={22} color="white" />
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          {/* DROPDOWN MENU */}
          {showMenu && (
            <div
              id="table-download-menu"
              style={{
                position: "absolute",
                top: "52px",
                right: "12px",
                background: "#fff",
                borderRadius: "8px",
                border: "1px solid #ddd",
                width: "160px",
                boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
                zIndex: 99
              }}
            >
              <div
                onClick={downloadSVG}
                style={{ padding: "12px 18px", cursor: "pointer", fontSize: "14px", borderBottom: "1px solid #ececec" }}
                onMouseEnter={e => e.target.style.background = "#f6f6f6"}
                onMouseLeave={e => e.target.style.background = "white"}
              >
               Download SVG
              </div>
              <div
                onClick={downloadPNG}
                style={{ padding: "12px 18px", cursor: "pointer", fontSize: "14px", borderBottom: "1px solid #ececec" }}
                onMouseEnter={e => e.target.style.background = "#f6f6f6"}
                onMouseLeave={e => e.target.style.background = "white"}
              >
               Download PNG
              </div>
              <div
                onClick={downloadExcel}
                style={{ padding: "12px 18px", cursor: "pointer", fontSize: "14px" }}
                onMouseEnter={e => e.target.style.background = "#f6f6f6"}
                onMouseLeave={e => e.target.style.background = "white"}
              >
               Download Excel
              </div>
            </div>
          )}

          <tbody>
            {paginateData.map((row, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? Styles.even : Styles.odd}>
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className={Styles["table-data"]}>
                    {row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className={Styles["pagination"]}>
        <button onClick={() => handlePagination(1)} disabled={currentPage === 1}><FaStepBackward /></button>
        <button onClick={() => handlePagination(currentPage - 1)} disabled={currentPage === 1}><FaArrowLeft /></button>
        <span>Page {currentPage} of {totalPages}</span>
        <button onClick={() => handlePagination(currentPage + 1)} disabled={currentPage === totalPages}><FaArrowRight /></button>
        <button onClick={() => handlePagination(totalPages)} disabled={currentPage === totalPages}><FaStepForward /></button>
      </div>
    </div>
  );
};

export default TableChart;
