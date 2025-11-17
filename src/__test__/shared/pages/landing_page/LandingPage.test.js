import React from "react";
// Import 'waitFor' for handling asynchronous updates
import { screen, fireEvent, render, waitFor } from "@testing-library/react";
import { useNavigate, HashRouter } from "react-router-dom";
import ThemeContext from "../../../../contexts/ThemeContext";
import MainContext from "../../../../contexts/MainContext";
import LandingPage, {
  handleClose,
  handleOutsideClick,
  handleProfile,
  openModal,
} from "../../../../shared/pages/landing_page/LandingPage";
// Import the service and URLs to be mocked
import { fetchApi } from "../../../../shared/services/http/HttpMethod";
import { url } from "../../../../environments/api_urls";

// --- Mocks ---

// 1. Mock the fetchApi service
jest.mock("../../../../shared/services/http/HttpMethod", () => ({
  fetchApi: jest.fn(),
}));

// 2. Mock react-router-dom
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

// 3. Mock child components to simplify testing
jest.mock(
  "../../../../shared/components/footer/Footer",
  () => () => <div data-testid="footer" />
);
jest.mock(
  "../../../../shared/components/loader/Loader",
  () =>
    ({ loading }) =>
      loading ? <div data-testid="loader" /> : null
);

// 🔁 UPDATED Success & Fail mocks so we can click "close" to exercise
// handleCloseSuccessModal / handleCloseFailModal
jest.mock(
  "../../../../shared/modals/success/Success",
  () =>
    (props) =>
      props.isOpen ? (
        <div data-testid="success-modal">
          {props.message}
          {/* NEW: wire to props.onClose so internal handler is executed */}
          <button
            data-testid="success-close-btn"
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
      ) : null
);
jest.mock(
  "../../../../shared/modals/fail/Fail",
  () =>
    (props) =>
      props.isOpen ? (
        <div data-testid="fail-modal">
          {props.message}
          {/* NEW: wire to props.onClose so internal handler is executed */}
          <button
            data-testid="fail-close-btn"
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
      ) : null
);

// --- Mock Data ---
const mockDatasets = [
  {
    id: 1,
    name: "Loan Performance",
    row_count: 100,
    uploaded_at: "2023-01-01T12:00:00Z",
  },
  {
    id: 2,
    name: "Customer Service",
    row_count: 200,
    uploaded_at: "2023-01-02T12:00:00Z",
  },
  {
    id: 3,
    name: "Bank Reconciliation",
    row_count: 300,
    uploaded_at: "2023-01-03T12:00:00Z",
  },
];

// --- Test Setup ---
const testLandingPage = () => {
  return render(
    <ThemeContext>
      <MainContext>
        <HashRouter>
          <LandingPage />
        </HashRouter>
      </MainContext>
    </ThemeContext>
  );
};

// --- Corrected Test Suite ---

describe("LandingPage Component", () => {
  let mockNavigate;

  beforeEach(() => {
    sessionStorage.clear();
    mockNavigate = jest.fn();
    useNavigate.mockReturnValue(mockNavigate);

    // Default: successful list API
    fetchApi.mockResolvedValue({
      success: true,
      datasets: mockDatasets.map((ds) => ({
        ...ds,
        uploaded_at: ds.uploaded_at,
      })),
    });

    // default firstName
    sessionStorage.setItem("firstName", "TestUser");
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("LandingPage renders and fetches datasets", async () => {
    testLandingPage();

    expect(fetchApi).toHaveBeenCalledWith("GET", url.logs.tableList, false);

    expect(await screen.findByText("Loan Performance")).toBeInTheDocument();
    expect(screen.getByText("Customer Service")).toBeInTheDocument();
    expect(screen.getByText("Bank Reconciliation")).toBeInTheDocument();
  });

  test("switchModule function updates sessionStorage and navigates correctly", async () => {
    testLandingPage();

    const loanTab = await screen.findByText(/Loan Performance/i);
    fireEvent.click(loanTab);
    expect(sessionStorage.getItem("datasetName")).toBe("Loan Performance");
    expect(sessionStorage.getItem("tabId")).toBe("1");
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");

    const customerTab = await screen.findByText(/Customer Service/i);
    fireEvent.click(customerTab);
    expect(sessionStorage.getItem("datasetName")).toBe("Customer Service");
    expect(sessionStorage.getItem("tabId")).toBe("2");
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");

    const bankTab = await screen.findByText(/Bank Reconciliation/i);
    fireEvent.click(bankTab);
    expect(sessionStorage.getItem("datasetName")).toBe("Bank Reconciliation");
    expect(sessionStorage.getItem("tabId")).toBe("3");
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });

  test("clicking on each tab triggers navigation with correct arguments", async () => {
    testLandingPage();

    fireEvent.click(await screen.findByText(/Loan Performance/i));
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");

    fireEvent.click(await screen.findByText(/Customer Service/i));
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");

    fireEvent.click(await screen.findByText(/Bank Reconciliation/i));
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });

  test("should show 'No datasets available' if API returns empty", async () => {
    fetchApi.mockResolvedValueOnce({ success: true, datasets: [] });

    testLandingPage();

    expect(
      await screen.findByText("No datasets available")
    ).toBeInTheDocument();
    expect(screen.queryByText("Loan Performance")).not.toBeInTheDocument();
  });

  // ---------- NEW: profile icon click (FaUserCircle → handleProfile) ----------
  test("clicking profile icon opens profile menu (covers FaUserCircle onClick)", async () => {
    const { container } = testLandingPage();

    // Wait for initial data load so header/profile is rendered
    await screen.findByText("Loan Performance");

    // The icon has className={Styles['profile-div-icon']}
    const profileIcon = container.querySelector(".profile-div-icon");
    expect(profileIcon).toBeTruthy();

    fireEvent.click(profileIcon);

    // When profileToggle = true, Logout option (or similar) should appear
    // Adjust text if your menu uses different label
    await waitFor(() => {
      expect(screen.getByText(/logout/i)).toBeInTheDocument();
    });
  });

  // ---------- NEW: handleListTable error branch ----------
  test("handles handleListTable error (fetchApi rejects) and stops loader", async () => {
    fetchApi.mockRejectedValueOnce(new Error("Network error"));

    testLandingPage();

    // Loader should appear initially
    expect(screen.getByTestId("loader")).toBeInTheDocument();

    // After error, loader removed and no datasets text or crash
    await waitFor(() => {
      expect(screen.queryByTestId("loader")).not.toBeInTheDocument();
    });
  });

  // ---------- NEW: delete dataset success + success modal + close ----------
  test("clicking delete icon shows success modal and closes it", async () => {
    fetchApi.mockReset();
    fetchApi
      .mockResolvedValueOnce({
        success: true,
        datasets: mockDatasets,
      }) // initial GET
      .mockResolvedValueOnce({
        success: true,
        message: "Deleted successfully",
      }) // DELETE success
      .mockResolvedValueOnce({
        success: true,
        datasets: mockDatasets.slice(1),
      }); // refreshed list

    testLandingPage();

    const loanTab = await screen.findByText("Loan Performance");
    expect(loanTab).toBeInTheDocument();

    const deleteIcons = screen.getAllByTitle("Delete dataset");
    fireEvent.click(deleteIcons[0]);

    // DELETE call
    await waitFor(() => {
      expect(fetchApi).toHaveBeenNthCalledWith(
        2,
        "DELETE",
        url.logs.deleteDataSet,
        false,
        { dataset_id: 1 }
      );
    });

    // Success modal should open (covers setSuccessModal + handleCloseSuccessModal path)
    const successModal = await screen.findByTestId("success-modal");
    expect(successModal).toBeInTheDocument();

    // Click close button in mocked Success component -> triggers handleCloseSuccessModal inside LandingPage
    const closeBtn = screen.getByTestId("success-close-btn");
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByTestId("success-modal")).not.toBeInTheDocument();
    });

    // Refetch list via handleListTable (already asserted by 3rd call)
    expect(fetchApi).toHaveBeenNthCalledWith(
      3,
      "GET",
      url.logs.tableList,
      false
    );
  });

  // ---------- NEW: delete dataset failure (response.success=false) ----------
  test("delete dataset shows fail modal on unsuccessful response and closes it", async () => {
    fetchApi.mockReset();
    fetchApi
      .mockResolvedValueOnce({
        success: true,
        datasets: mockDatasets,
      }) // initial GET
      .mockResolvedValueOnce({
        success: false,
        message: "Failed to delete",
      }); // DELETE failure

    testLandingPage();

    const loanTab = await screen.findByText("Loan Performance");
    expect(loanTab).toBeInTheDocument();

    const deleteIcons = screen.getAllByTitle("Delete dataset");
    fireEvent.click(deleteIcons[0]);

    // Ensure the DELETE call happened
    await waitFor(() => {
      expect(fetchApi).toHaveBeenNthCalledWith(
        2,
        "DELETE",
        url.logs.deleteDataSet,
        false,
        { dataset_id: 1 }
      );
    });

    // Fail modal should render (covers setFailModal)
    const failModal = await screen.findByTestId("fail-modal");
    expect(failModal).toBeInTheDocument();

    // Click close button in mocked Fail component -> triggers handleCloseFailModal inside LandingPage
    const failCloseBtn = screen.getByTestId("fail-close-btn");
    fireEvent.click(failCloseBtn);

    await waitFor(() => {
      expect(screen.queryByTestId("fail-modal")).not.toBeInTheDocument();
    });
  });

  // ---------- NEW: delete dataset error (catch) ----------
  test("delete dataset handles error in catch block", async () => {
    fetchApi.mockReset();
    fetchApi
      .mockResolvedValueOnce({
        success: true,
        datasets: mockDatasets,
      }) // initial GET
      .mockRejectedValueOnce(new Error("Delete error")); // DELETE throws

    const consoleSpy = jest
      .spyOn(console, "log")
      .mockImplementation(() => {});

    testLandingPage();

    const loanTab = await screen.findByText("Loan Performance");
    const deleteIcons = screen.getAllByTitle("Delete dataset");
    fireEvent.click(deleteIcons[0]);

    await waitFor(() => {
      expect(fetchApi).toHaveBeenNthCalledWith(
        2,
        "DELETE",
        url.logs.deleteDataSet,
        false,
        { dataset_id: 1 }
      );
    });

    // Should not crash; catch branch executed
    expect(screen.getByText("Loan Performance")).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  // ---------- NEW: pagination behavior ----------
  test("pagination shows arrows and switches pages", async () => {
    const manyDatasets = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      name: `Dataset ${i + 1}`,
      row_count: 10 * (i + 1),
      uploaded_at: "2023-01-01T12:00:00Z",
    }));

    fetchApi.mockResolvedValueOnce({
      success: true,
      datasets: manyDatasets,
    });

    testLandingPage();

    // Page 1: 1-6 visible
    expect(await screen.findByText("Dataset 1")).toBeInTheDocument();
    expect(screen.getByText("Dataset 6")).toBeInTheDocument();
    expect(screen.queryByText("Dataset 7")).not.toBeInTheDocument();

    const nextButton = screen.getByRole("button", { name: "→" });
    fireEvent.click(nextButton);

    expect(await screen.findByText("Dataset 7")).toBeInTheDocument();
    expect(screen.queryByText("Dataset 1")).not.toBeInTheDocument();

    const prevButton = screen.getByRole("button", { name: "←" });
    fireEvent.click(prevButton);

    expect(await screen.findByText("Dataset 1")).toBeInTheDocument();
  });

  // ---------- NEW: upload modal open/close by overlay ----------
  test("opens Upload Dataset modal and closes when clicking overlay", async () => {
    fetchApi.mockResolvedValueOnce({
      success: true,
      datasets: mockDatasets,
    });

    const { container } = testLandingPage();

    const uploadButton = await screen.findByText("Upload Dataset");
    fireEvent.click(uploadButton);

    const modalTitle = screen.getByText("Upload Your Dataset with Metadata");
    expect(modalTitle).toBeInTheDocument();

    // Click outside overlay (modal background)
    // Adjust selector according to your actual modal wrapper class
    const modalOverlay =
      container.querySelector(".modal") ||
      modalTitle.parentElement.parentElement;
    fireEvent.click(modalOverlay);

    await waitFor(() => {
      expect(
        screen.queryByText("Upload Your Dataset with Metadata")
      ).not.toBeInTheDocument();
    });
  });

  // ---------- NEW: upload modal close button (setShowUploadModal(false)) ----------
  test("Upload Dataset modal close button closes the modal", async () => {
    fetchApi.mockResolvedValueOnce({
      success: true,
      datasets: mockDatasets,
    });

    const { container } = testLandingPage();

    const uploadButton = await screen.findByText("Upload Dataset");
    fireEvent.click(uploadButton);

    const modalTitle = screen.getByText("Upload Your Dataset with Metadata");
    expect(modalTitle).toBeInTheDocument();

    // Close button likely has Styles.closeButton class; adjust if different
    const closeBtn =
      container.querySelector(".closeButton") ||
      screen.getByRole("button", { name: /×|close/i });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(
        screen.queryByText("Upload Your Dataset with Metadata")
      ).not.toBeInTheDocument();
    });
  });

  // ---------- NEW: upload success branch (reset fields, close modal, refetch list) ----------
  test("successful upload resets fields, closes modal and refreshes dataset list", async () => {
    fetchApi.mockReset();
    // Initial table list
    fetchApi
      .mockResolvedValueOnce({
        success: true,
        datasets: mockDatasets,
      }) // GET tableList on mount
      .mockResolvedValueOnce({
        success: true,
        message: "Upload success",
      }) // Upload success (this will be handled via native fetch, not fetchApi)
      .mockResolvedValueOnce({
        success: true,
        datasets: mockDatasets.concat({
          id: 4,
          name: "New Dataset",
          row_count: 50,
          uploaded_at: "2023-01-04T12:00:00Z",
        }),
      }); // handleListTable refetch

    // Mock global.fetch used inside upload handler
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          success: true,
          message: "Upload success",
        }),
    });

    testLandingPage();

    const uploadButton = await screen.findByText("Upload Dataset");
    fireEvent.click(uploadButton);

    const nameInput = screen.getByPlaceholderText("Enter dataset name");
    fireEvent.change(nameInput, { target: { value: "New Dataset" } });

    const fileInputs = document.querySelectorAll('input[type="file"]');
    const datasetFileInput = fileInputs[0];
    const metadataFileInput = fileInputs[1];

    const datasetFile = new File(["dummy"], "dataset.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const metadataFile = new File(["dummy"], "metadata.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    fireEvent.change(datasetFileInput, { target: { files: [datasetFile] } });
    fireEvent.change(metadataFileInput, { target: { files: [metadataFile] } });

    const submitButton = screen.getByText("Upload and Process Dataset");
    fireEvent.click(submitButton);

    // Upload API call via native fetch
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        url.upload.uploadDataset,
        expect.any(Object)
      );
    });

    // Loader should eventually disappear (setLoader(false))
    await waitFor(() => {
      expect(screen.queryByTestId("loader")).not.toBeInTheDocument();
    });

    // Dataset name reset
    expect(nameInput.value).toBe("");

    // Modal closed (setShowUploadModal(false))
    await waitFor(() => {
      expect(
        screen.queryByText("Upload Your Dataset with Metadata")
      ).not.toBeInTheDocument();
    });

    // handleListTable triggered => tableList GET called again after upload
    expect(fetchApi).toHaveBeenNthCalledWith(
      3,
      "GET",
      url.logs.tableList,
      false
    );

    // Optionally ensure new dataset exists (depends on how UI renders it)
    // expect(await screen.findByText("New Dataset")).toBeInTheDocument();
  });

  test("submits Upload Dataset form and calls fetch with error (catch branch)", async () => {
    fetchApi.mockReset();
    fetchApi.mockResolvedValueOnce({
      success: true,
      datasets: [],
    });

    // Mock fetch to reject
    global.fetch = jest.fn().mockRejectedValueOnce(new Error("Upload error"));
    const consoleSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    window.alert = jest.fn();

    testLandingPage();

    const uploadButton = await screen.findByText("Upload Dataset");
    fireEvent.click(uploadButton);

    const nameInput = screen.getByPlaceholderText("Enter dataset name");
    fireEvent.change(nameInput, { target: { value: "Error Dataset" } });

    const fileInputs = document.querySelectorAll('input[type="file"]');
    const datasetFileInput = fileInputs[0];
    const metadataFileInput = fileInputs[1];

    const datasetFile = new File(["dummy"], "dataset.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const metadataFile = new File(["dummy"], "metadata.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    fireEvent.change(datasetFileInput, { target: { files: [datasetFile] } });
    fireEvent.change(metadataFileInput, { target: { files: [metadataFile] } });

    const submitButton = screen.getByText("Upload and Process Dataset");
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        url.upload.uploadDataset,
        expect.any(Object)
      );
    });

    // error branch -> console.error + alert
    expect(consoleSpy).toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith("Failed to upload dataset");

    consoleSpy.mockRestore();
  });
});

// Your other describe block for helper functions was correct
describe("Profile Handlers", () => {
  let mockSetProfileToggle;
  let mockSetIsOpen;
  let mockSetMessage;
  let mockMenuRef;

  beforeEach(() => {
    mockSetProfileToggle = jest.fn();
    mockSetIsOpen = jest.fn();
    mockSetMessage = jest.fn();
    mockMenuRef = { current: { contains: jest.fn() } };
  });

  test("handleProfile should toggle profile state", () => {
    handleProfile(mockSetProfileToggle, true);
    expect(mockSetProfileToggle).toHaveBeenCalledWith(false);

    handleProfile(mockSetProfileToggle, false);
    expect(mockSetProfileToggle).toHaveBeenCalledWith(true);
  });

  test("openModal should open modal and set message", () => {
    openModal(mockSetIsOpen, mockSetMessage);
    expect(mockSetIsOpen).toHaveBeenCalledWith(true);
    expect(mockSetMessage).toHaveBeenCalledWith(
      "Are you sure you want to Logout?"
    );
  });

  test("handleClose should close modal", () => {
    handleClose(mockSetIsOpen);
    expect(mockSetIsOpen).toHaveBeenCalledWith(false);
  });

  test("handleOutsideClick should close profile toggle if click is outside", () => {
    const mockEvent = { target: "outsideElement" };
    mockMenuRef.current.contains.mockReturnValue(false);

    handleOutsideClick(mockEvent, mockMenuRef, mockSetProfileToggle);
    expect(mockSetProfileToggle).toHaveBeenCalledWith(false);
  });

  test("handleOutsideClick should not close profile toggle if click is inside", () => {
    const mockEvent = { target: "insideElement" };
    mockMenuRef.current.contains.mockReturnValue(true);

    handleOutsideClick(mockEvent, mockMenuRef, mockSetProfileToggle);
    expect(mockSetProfileToggle).not.toHaveBeenCalled();
  });
});
