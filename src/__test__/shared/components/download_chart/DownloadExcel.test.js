 
import html2canvas from "html2canvas";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
 

jest.mock("file-saver", () => ({
  saveAs: jest.fn(),
}));

jest.mock("html2canvas", () => jest.fn());

 
let mockWorkbook;
let mockWorksheet;

jest.mock("exceljs", () => ({
  Workbook: jest.fn().mockImplementation(() => mockWorkbook),
}));

import { downloadChart } from "../../../../shared/components/download_chart/DownloadExcel";

 

describe("downloadChart", () => {
  let chartRef;
  let question;
  let description;
  let chartData;

  beforeEach(() => {
    jest.clearAllMocks();

    chartRef = { current: document.createElement("div") };
    question = "Sales Report?";
    description = "Sales Chart";

    chartData = [
      { month: "Jan", revenue: 5000 },
      { month: "Feb", revenue: 6200 },
    ];

    html2canvas.mockResolvedValue({
      toDataURL: () => "data:image/png;base64,image123",
    });

  
    mockWorksheet = {
      getCell: jest.fn(() => ({ value: "", font: {} })),
      getRow: jest.fn(() => ({ font: {} })),
      addRow: jest.fn(),
      addImage: jest.fn(),
      columns: [],
    };

    mockWorkbook = {
      addWorksheet: jest.fn(() => mockWorksheet),
      addImage: jest.fn(() => 99),
      xlsx: {
        writeBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(10)),
      },
    };
  });

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));


  test("successfully downloads Excel file", async () => {
    await downloadChart(chartRef, question, description, chartData);
    await flush();

    expect(html2canvas).toHaveBeenCalledWith(chartRef.current, { useCORS: true });
    expect(mockWorkbook.addWorksheet).toHaveBeenCalledWith("Chart Data");
    expect(mockWorksheet.getCell).toHaveBeenCalledWith("A1");
    expect(saveAs).toHaveBeenCalled();
    expect(saveAs.mock.calls[0][1]).toBe("Sales Chart.xlsx");
  });

  test("handles missing question gracefully", async () => {
    await downloadChart(chartRef, undefined, description, chartData);
    await flush();

    expect(saveAs).toHaveBeenCalled();
  });

  test("uses default file name when chart description is missing", async () => {
    await downloadChart(chartRef, question, undefined, chartData);
    await flush();

    expect(saveAs.mock.calls[0][1]).toBe("chart.xlsx");
  });

  test("logs error when canvas fails", async () => {
    console.error = jest.fn();
    html2canvas.mockRejectedValueOnce(new Error("canvas fail"));

    await downloadChart(chartRef, question, description, chartData);
    await flush();

    expect(console.error).toHaveBeenCalledWith(
      "Error creating Excel file:",
      expect.any(Error)
    );
  });

  test("logs error when Excel writeBuffer fails", async () => {
    console.error = jest.fn();
    mockWorkbook.xlsx.writeBuffer.mockRejectedValueOnce(new Error("write fail"));

    await downloadChart(chartRef, question, description, chartData);
    await flush();

    expect(console.error).toHaveBeenCalledWith(
      "Error creating Excel file:",
      expect.any(Error)
    );
  });

  test("logs error when chartRef is null", async () => {
    console.error = jest.fn();
    await downloadChart({ current: null }, question, description, chartData);

    expect(console.error).toHaveBeenCalledWith("Chart element not found!");
  });
});
