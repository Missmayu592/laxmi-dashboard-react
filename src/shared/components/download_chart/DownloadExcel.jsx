import html2canvas from "html2canvas";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { url } from "../../../environments/api_urls";
import { POSTEXCELBLOB } from "../../services/http/HttpMethod";

// export const downloadChart = async (chartRef, question, chart_description) => {
    
    

//     try {


//         // **Delay to allow chart to render properly before capturing**
//         await new Promise((resolve) => setTimeout(resolve, 300));

//         // **Step 1: Capture Chart as Image**
//         const canvas = await html2canvas(chartRef.current, { useCORS: true });
//         const chartImageBase64 = canvas.toDataURL("image/png");


//         // **Step 2: Get Excel Blob from Backend**
//         const response = await POSTEXCELBLOB(url.download.downloadChart, {
//             question: question || "Unknown Question",
//             chart_description: chart_description || "Chart"
//         });



//         // **Step 3: Convert Blob to Workbook**
//         const arrayBuffer = await response.arrayBuffer();
//         const workbook = new ExcelJS.Workbook();
//         await workbook.xlsx.load(arrayBuffer);

//         // **Step 4: Ensure Worksheet Exists**
//         const worksheet = workbook.getWorksheet(1);


//         // **Step 5: Add Image to Excel**
//         const imageId = workbook.addImage({
//             base64: chartImageBase64,
//             extension: "png",
//         });

//         worksheet.addImage(imageId, {
//             tl: { col: 5, row: 6 }, // Start from column 'D' and row 6
//             ext: { width: 500, height: 300 }
//         });


//         // **Step 6: Save Updated Excel File**
//         const modifiedExcel = await workbook.xlsx.writeBuffer();
//         const blob = new Blob([modifiedExcel], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
//         saveAs(blob, `${chart_description}.xlsx`);


//     } catch (error) {
//         console.error("Error downloading chart:", error);
//     }
// };



export const downloadChart = async (chartRef, question, chart_description, chartData) => {
  if (!chartRef.current) {
    console.error("Chart element not found!");
    return;
  }

  try {
    // Small delay to ensure chart renders fully
    await new Promise((r) => setTimeout(r, 300));

    // 1️⃣ Capture chart as image
    const canvas = await html2canvas(chartRef.current, { useCORS: true });
    const chartImageBase64 = canvas.toDataURL("image/png");

    // 2️⃣ Create new Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Chart Data");

    // 3️⃣ Add chart title and question
    worksheet.getCell("A1").value = chart_description || "Chart";
    worksheet.getCell("A2").value = question || "";
    worksheet.getRow(1).font = { bold: true, size: 14 };
    worksheet.getRow(2).font = { italic: true, size: 12 };

    // 4️⃣ Write chart data as table
    if (Array.isArray(chartData) && chartData.length > 0) {
      const headers = Object.keys(chartData[0]);
      worksheet.addRow([]);
      worksheet.addRow(headers).font = { bold: true };

      chartData.forEach((row) => {
        worksheet.addRow(headers.map((key) => row[key]));
      });

      worksheet.columns.forEach((col) => {
        col.width = Math.max(15, ...col.values.map((v) => (v ? v.toString().length : 0)));
      });
    }

    // 5️⃣ Add captured chart image
    const imageId = workbook.addImage({
      base64: chartImageBase64,
      extension: "png",
    });

    worksheet.addImage(imageId, {
      tl: { col: 0, row: (chartData?.length || 0) + 4 },
      ext: { width: 500, height: 300 },
    });

    // 6️⃣ Download Excel file
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `${chart_description || "chart"}.xlsx`
    );
  } catch (error) {
    console.error("Error creating Excel file:", error);
  }
};



// export const downloadChart2 = async (chartRef, question, chart_description) => {

    

//     if (!chartRef.current) {
//         console.error("Chart element not found!");
//         return;
//     }

//     try {
//         // Capture chart as a Base64 image using the ref
//         const canvas = await html2canvas(chartRef.current);
//         const chartImageBase64 = canvas.toDataURL("image/png"); // Convert to Base64

//         const bodyToSend = {
//             question,
//             chart_description,
//             chart_image: chartImageBase64, // Send image in API body
//         };

//         const response = await POSTEXCELBLOB(url.download.downloadChart, bodyToSend);

//         // Create a blob URL and trigger download
//         const blobUrl = window.URL.createObjectURL(response);
//         const link = document.createElement('a');
//         link.href = blobUrl;
//         link.setAttribute('download', `${chart_description}.xlsx`);
//         document.body.appendChild(link);
//         link.click();

//         // Cleanup
//         document.body.removeChild(link);
//         window.URL.revokeObjectURL(blobUrl);
//     } catch (error) {
//         console.error("Error capturing chart image or downloading chart:", error);
//     }
// };