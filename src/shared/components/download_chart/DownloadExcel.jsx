import html2canvas from "html2canvas";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { url } from "../../../environments/api_urls";
import { POSTEXCELBLOB } from "../../services/http/HttpMethod";

export const downloadChart = async (chartRef, question, chart_description) => {
    
    const token = sessionStorage.getItem("token");

    try {


        // **Delay to allow chart to render properly before capturing**
        await new Promise((resolve) => setTimeout(resolve, 300));

        // **Step 1: Capture Chart as Image**
        const canvas = await html2canvas(chartRef.current, { useCORS: true });
        const chartImageBase64 = canvas.toDataURL("image/png");


        // **Step 2: Get Excel Blob from Backend**
        const response = await POSTEXCELBLOB(url.download.downloadChart, token, {
            question: question || "Unknown Question",
            chart_description: chart_description || "Chart"
        });



        // **Step 3: Convert Blob to Workbook**
        const arrayBuffer = await response.arrayBuffer();
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(arrayBuffer);

        // **Step 4: Ensure Worksheet Exists**
        const worksheet = workbook.getWorksheet(1);


        // **Step 5: Add Image to Excel**
        const imageId = workbook.addImage({
            base64: chartImageBase64,
            extension: "png",
        });

        worksheet.addImage(imageId, {
            tl: { col: 5, row: 6 }, // Start from column 'D' and row 6
            ext: { width: 500, height: 300 }
        });


        // **Step 6: Save Updated Excel File**
        const modifiedExcel = await workbook.xlsx.writeBuffer();
        const blob = new Blob([modifiedExcel], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        saveAs(blob, `${chart_description}.xlsx`);


    } catch (error) {
        console.error("Error downloading chart:", error);
    }
};




export const downloadChart2 = async (chartRef, question, chart_description) => {
    const token = sessionStorage.getItem('token');

    if (!chartRef.current) {
        console.error("Chart element not found!");
        return;
    }

    try {
        // Capture chart as a Base64 image using the ref
        const canvas = await html2canvas(chartRef.current);
        const chartImageBase64 = canvas.toDataURL("image/png"); // Convert to Base64

        const bodyToSend = {
            question,
            chart_description,
            chart_image: chartImageBase64, // Send image in API body
        };

        const response = await POSTEXCELBLOB(url.download.downloadChart, token, bodyToSend);

        // Create a blob URL and trigger download
        const blobUrl = window.URL.createObjectURL(response);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.setAttribute('download', `${chart_description}.xlsx`);
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
        console.error("Error capturing chart image or downloading chart:", error);
    }
};