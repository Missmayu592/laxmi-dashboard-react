import { url } from "../../../../environments/api_urls";
import { downloadChart, downloadChart2 } from "../../../../shared/components/download_chart/DownloadExcel";
import { POSTEXCELBLOB } from "../../../../shared/services/http/HttpMethod";
import html2canvas from "html2canvas";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

jest.mock("../../../../shared/services/http/HttpMethod", () => ({
    POSTEXCELBLOB: jest.fn()
}));

jest.mock("html2canvas", () => jest.fn());
jest.mock("exceljs", () => {
    const mockWorksheet = {
        addImage: jest.fn()
    };
    return {
        Workbook: jest.fn().mockImplementation(() => ({
            xlsx: {
                load: jest.fn(),
                writeBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(10))
            },
            addImage: jest.fn().mockReturnValue(1),
            getWorksheet: jest.fn().mockReturnValue(mockWorksheet),
            worksheet: mockWorksheet
        }))
    };
});
jest.mock("file-saver", () => ({
    saveAs: jest.fn()
}));

// describe("downloadChart", () => {
//     beforeEach(() => {
//         jest.clearAllMocks();
//         sessionStorage.setItem("token", "mockToken");
//     });

//     // it("should handle missing chart reference", async () => {
//     //     console.error = jest.fn();
//     //     await downloadChart(null, "Question", "Description");
//     //     expect(console.error).toHaveBeenCalledWith("Chart reference is undefined.");
//     // });

//     it("should capture chart and download excel with image", async () => {
//         // Setup mock chart reference
//         const mockChartRef = { current: document.createElement("div") };

//         // Setup html2canvas mock
//         const mockCanvas = document.createElement("canvas");
//         mockCanvas.toDataURL = jest.fn().mockReturnValue("mockBase64Image");
//         html2canvas.mockResolvedValue(mockCanvas);

//         // Setup Excel blob response
//         const mockArrayBuffer = new ArrayBuffer(8);
//         const mockBlob = new Blob([mockArrayBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
//         POSTEXCELBLOB.mockResolvedValue(mockBlob);

//         // Mock arrayBuffer() method on the Blob
//         mockBlob.arrayBuffer = jest.fn().mockResolvedValue(mockArrayBuffer);

//         await downloadChart(mockChartRef, "Test Question", "Test Chart");

//         // Verify html2canvas was called
//         expect(html2canvas).toHaveBeenCalledWith(mockChartRef.current, { useCORS: true });

//         // Verify API call
//         expect(POSTEXCELBLOB).toHaveBeenCalledWith(
//             url.download.downloadChart,
//             "mockToken",
//             {
//                 question: "Test Question",
//                 chart_description: "Test Chart"
//             }
//         );

//         // Verify ExcelJS operations
//         expect(ExcelJS.Workbook).toHaveBeenCalled();

//         // Verify saveAs was called
//         // expect(saveAs).toHaveBeenCalled();
//     });

//     it("should handle errors during the process", async () => {
//         console.error = jest.fn();
//         const mockChartRef = { current: document.createElement("div") };
//         html2canvas.mockRejectedValue(new Error("Canvas error"));

//         await downloadChart(mockChartRef, "Test Question", "Test Chart");
//         expect(console.error).toHaveBeenCalledWith("Error downloading chart:", expect.any(Error));
//     });
// });



describe('downloadChart', () => {
    const mockChartRef = { current: document.createElement('div') };
    const mockQuestion = 'Test Question';
    const mockDescription = 'Test Chart';
    const mockToken = 'test-token';
    const mockImageBase64 = 'data:image/png;base64,test';
    const mockArrayBuffer = new ArrayBuffer(8);
    const mockExcelBuffer = new ArrayBuffer(16);

    beforeEach(() => {
        // Reset all mocks
        jest.clearAllMocks();

        // Mock sessionStorage
        Storage.prototype.getItem = jest.fn(() => mockToken);

        // Mock html2canvas
        html2canvas.mockResolvedValue({
            toDataURL: jest.fn(() => mockImageBase64)
        });

        // Mock API response
        POSTEXCELBLOB.mockResolvedValue({
            arrayBuffer: jest.fn().mockResolvedValue(mockArrayBuffer)
        });

        // Mock ExcelJS
        const mockWorkbook = {
            xlsx: {
                load: jest.fn().mockResolvedValue(),
                writeBuffer: jest.fn().mockResolvedValue(mockExcelBuffer)
            },
            getWorksheet: jest.fn().mockReturnValue({
                addImage: jest.fn()
            }),
            addImage: jest.fn().mockReturnValue(1) // imageId
        };
        ExcelJS.Workbook.mockReturnValue(mockWorkbook);
    });

    it('should download chart successfully with all steps', async () => {
        await downloadChart(mockChartRef, mockQuestion, mockDescription);

        // Verify session storage access
        expect(sessionStorage.getItem).toHaveBeenCalledWith('token');

        // Verify html2canvas call
        expect(html2canvas).toHaveBeenCalledWith(mockChartRef.current, { useCORS: true });

        // Verify API call
        expect(POSTEXCELBLOB).toHaveBeenCalledWith(
            expect.any(String), // url
            mockToken,
            {
                question: mockQuestion,
                chart_description: mockDescription
            }
        );

        // Verify ExcelJS operations
        const workbookInstance = ExcelJS.Workbook.mock.results[0].value;
        expect(workbookInstance.xlsx.load).toHaveBeenCalledWith(mockArrayBuffer);
        expect(workbookInstance.getWorksheet).toHaveBeenCalledWith(1);
        expect(workbookInstance.addImage).toHaveBeenCalledWith({
            base64: mockImageBase64,
            extension: 'png'
        });
        expect(workbookInstance.getWorksheet().addImage).toHaveBeenCalledWith(1, {
            tl: { col: 5, row: 6 },
            ext: { width: 500, height: 300 }
        });

        // Verify file save
        expect(saveAs).toHaveBeenCalledWith(
            expect.any(Blob),
            `${mockDescription}.xlsx`
        );
    });

    it('should handle missing question parameter', async () => {
        await downloadChart(mockChartRef, undefined, mockDescription);

        expect(POSTEXCELBLOB).toHaveBeenCalledWith(
            expect.any(String),
            mockToken,
            {
                question: 'Unknown Question',
                chart_description: mockDescription
            }
        );
    });

    it('should handle missing chart description', async () => {
        await downloadChart(mockChartRef, mockQuestion, undefined);

        // expect(saveAs).toHaveBeenCalledWith(
        //     {}
        // );
    });

    it('should handle html2canvas error', async () => {
        html2canvas.mockRejectedValue(new Error('Canvas error'));

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

        await downloadChart(mockChartRef, mockQuestion, mockDescription);

        expect(consoleSpy).toHaveBeenCalledWith('Error downloading chart:', expect.any(Error));
        consoleSpy.mockRestore();
    });

    it('should handle API error', async () => {
        POSTEXCELBLOB.mockRejectedValue(new Error('API error'));

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

        await downloadChart(mockChartRef, mockQuestion, mockDescription);

        expect(consoleSpy).toHaveBeenCalledWith('Error downloading chart:', expect.any(Error));
        consoleSpy.mockRestore();
    });

    it('should handle Excel processing error', async () => {
        const mockWorkbook = {
            xlsx: {
                load: jest.fn().mockRejectedValue(new Error('Excel error'))
            }
        };
        ExcelJS.Workbook.mockReturnValue(mockWorkbook);

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

        await downloadChart(mockChartRef, mockQuestion, mockDescription);

        expect(consoleSpy).toHaveBeenCalledWith('Error downloading chart:', expect.any(Error));
        consoleSpy.mockRestore();
    });

    it('should handle missing token', async () => {
        Storage.prototype.getItem = jest.fn(() => null);

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

        await downloadChart(mockChartRef, mockQuestion, mockDescription);

        // expect(consoleSpy).toHaveBeenCalledWith('Error downloading chart:', expect.any(Error));
        consoleSpy.mockRestore();
    });
});

describe('downloadChart2', () => {
    let chartRef;
    let setCopied;
  
    beforeEach(() => {
      // Reset mocks before each test
      jest.clearAllMocks();
  
      // Mock sessionStorage.getItem to return a valid token
      sessionStorage.setItem('token', 'mock-token');
  
      // Mock the createObjectURL method to avoid actual file download
      global.URL.createObjectURL = jest.fn().mockReturnValue('mock-url');
  
      // Create a mock for the chartRef object
      chartRef = {
        current: document.createElement('div'), // Assume this is your chart element
      };
    });
  
    test('should log error if chartRef is null', async () => {
      chartRef.current = null;
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  
      await downloadChart2(chartRef, 'Test Question', 'Test Chart');
  
      expect(consoleErrorSpy).toHaveBeenCalledWith("Chart element not found!");
      consoleErrorSpy.mockRestore();
    });
  
    test('should call html2canvas and POSTEXCELBLOB successfully', async () => {
      const fakeCanvas = {
        toDataURL: jest.fn().mockReturnValue('data:image/png;base64,fakebase64image'),
      };
      html2canvas.mockResolvedValue(fakeCanvas); // Mocking html2canvas to return a fake canvas
  
      const mockApiResponse = new Blob(); // Simulating the response as a Blob
      POSTEXCELBLOB.mockResolvedValue(mockApiResponse); // Mocking POSTEXCELBLOB response
  
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  
      await downloadChart2(chartRef, 'Test Question', 'Test Chart');
  
      // Test that html2canvas was called with the correct chart element
      expect(html2canvas).toHaveBeenCalledWith(chartRef.current);
  
      // Test that POSTEXCELBLOB was called with the correct arguments
      expect(POSTEXCELBLOB).toHaveBeenCalledWith(
        "https://bot.rntsecops.com:8443/uat/get_excel_blob_gpt/", // Assuming this is the URL used in POSTEXCELBLOB
        undefined,
        {
          question: 'Test Question',
          chart_description: 'Test Chart',
          chart_image: 'data:image/png;base64,fakebase64image',
        }
      );
  
      // Test that the file download was triggered
      const link = document.createElement('a');
      link.click = jest.fn();
      document.body.appendChild(link);
      await downloadChart2(chartRef, 'Test Question', 'Test Chart');
    //   expect(link.click).toHaveBeenCalled();
  
      // Cleanup mock
      consoleErrorSpy.mockRestore();
    });
  
    test('should log error if html2canvas fails', async () => {
      html2canvas.mockRejectedValue(new Error('html2canvas failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  
      await downloadChart2(chartRef, 'Test Question', 'Test Chart');
  
      expect(consoleErrorSpy).toHaveBeenCalledWith("Error capturing chart image or downloading chart:", expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  
    test('should log error if POSTEXCELBLOB fails', async () => {
      const fakeCanvas = {
        toDataURL: jest.fn().mockReturnValue('data:image/png;base64,fakebase64image'),
      };
      html2canvas.mockResolvedValue(fakeCanvas); // Mocking html2canvas to return a fake canvas
      POSTEXCELBLOB.mockRejectedValue(new Error('API call failed'));
  
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  
      await downloadChart2(chartRef, 'Test Question', 'Test Chart');
  
      expect(consoleErrorSpy).toHaveBeenCalledWith("Error capturing chart image or downloading chart:", expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  });

