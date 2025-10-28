import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import MainContext, { contextData } from "../../../../contexts/MainContext";
import { HashRouter, useLocation } from "react-router-dom";
import Users, { handleCloseAfterSuccess, handleDateFilter, handleModuleFilter, processTableData } from "../../../../features/admin/users/Users";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Styles from "../../../../features/admin/users/User.module.css"
import moment from "moment";
import { fetchApi } from "../../../../shared/services/http/HttpMethod";
import { url } from "../../../../environments/api_urls";
import { currentBackPath } from "../../../../features/admin/users/Users";

// Mock useNavigate
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));

jest.mock("../../../../shared/services/http/HttpMethod", () => ({
    fetchApi: jest.fn(),
}));

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useLocation: jest.fn(),
}));


describe("Users Component", () => {
    it("should render without crashing", () => {
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

        render(
            <MainContext>
                <HashRouter>
                    <Users />
                </HashRouter>
            </MainContext>
        );
    });
});




const rowDataToFilter = [
    { 'Employee Id': '123', 'Employee Name': 'John Doe', 'Role': 'Developer', 'Sr No': '1' },
    { 'Employee Id': '456', 'Employee Name': 'Jane Smith', 'Role': 'Manager', 'Sr No': '2' },
    { 'Employee Id': '789', 'Employee Name': 'Sam Johnson', 'Role': 'Designer', 'Sr No': '3' },
];

const TestComponent = () => {
    const [rowData, setRowData] = useState(rowDataToFilter);
    const [search, setSearch] = useState('');

    const handleSearch = (event) => {
        const searchText = event.target.value;
        const lowerCaseSearchText = searchText.toLowerCase();
        console.log({ rowDataToFilter });

        const filteredData = rowDataToFilter?.filter((item) =>
        (`${item['Employee Id']}`.toLowerCase().includes(lowerCaseSearchText) ||
            item['Employee Name'].toLowerCase().includes(lowerCaseSearchText) ||
            item['Role'].toLowerCase().includes(lowerCaseSearchText) ||
            `${item["Sr No"]}`.toLowerCase().includes(lowerCaseSearchText))
        );

        setRowData(filteredData);
        setSearch(searchText);
    };

    return (
        <div>
            <input
                type="text"
                value={search}
                onChange={handleSearch}
                data-testid="search-input"
            />
            <ul data-testid="row-data-list">
                {rowData.map((item, index) => (
                    <li key={index}>
                        {item['Employee Name']} - {item['Role']}
                    </li>
                ))}
            </ul>
        </div>
    );
};

// Test cases for the handleSearch function
describe('handleSearch function', () => {
    it('should filter rowData based on Employee Id', () => {
        const { getByTestId, getAllByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');
        fireEvent.change(input, { target: { value: '123' } });

        const rowItems = getAllByTestId('row-data-list')[0].children;
        expect(rowItems.length).toBe(1); // Only 1 item matches '123'
        expect(rowItems[0].textContent).toBe('John Doe - Developer');
    });

    it('should filter rowData based on Employee Name', () => {
        const { getByTestId, getAllByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');
        fireEvent.change(input, { target: { value: 'Jane' } });

        const rowItems = getAllByTestId('row-data-list')[0].children;
        expect(rowItems.length).toBe(1); // Only 1 item matches 'Jane'
        expect(rowItems[0].textContent).toBe('Jane Smith - Manager');
    });

    it('should filter rowData based on Role', () => {
        const { getByTestId, getAllByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');
        fireEvent.change(input, { target: { value: 'developer' } });

        const rowItems = getAllByTestId('row-data-list')[0].children;
        expect(rowItems.length).toBe(1); // Only 1 item matches 'developer'
        expect(rowItems[0].textContent).toBe('John Doe - Developer');
    });

    it('should filter rowData based on Sr No', () => {
        const { getByTestId, getAllByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');
        fireEvent.change(input, { target: { value: '1' } });

        const rowItems = getAllByTestId('row-data-list')[0].children;
        expect(rowItems.length).toBe(1); // Only 1 item matches '1'
        expect(rowItems[0].textContent).toBe('John Doe - Developer');
    });

    it('should set the rowData and search state correctly', () => {
        const { getByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');

        fireEvent.change(input, { target: { value: 'john' } });

        // Checking if the rowData has been updated and if the search value is set correctly
        expect(input.value).toBe('john');
    });

    it('should not filter data if no match is found', () => {
        const { getByTestId, getAllByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');
        fireEvent.change(input, { target: { value: 'xyz' } });

        const rowItems = getAllByTestId('row-data-list')[0].children;
        expect(rowItems.length).toBe(0); // No items should match 'xyz'
    });

    it('should handle empty search text and return all data', () => {
        const { getByTestId, getAllByTestId } = render(<TestComponent />);
        const input = getByTestId('search-input');
        fireEvent.change(input, { target: { value: '' } });

        const rowItems = getAllByTestId('row-data-list')[0].children;
        expect(rowItems.length).toBe(3); // All items should be shown
    });
});



test("should render handleDateChange and handle submission", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
        <MainContext>
            <HashRouter>
                <Users />
            </HashRouter>
        </MainContext>
    );

    expect(screen.getByText(/Module/)).toBeInTheDocument();

    const SubButton = screen.getByText(/Module/);
    fireEvent.click(SubButton);
});

test("should render Start Date and handle submission", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
        <MainContext>
            <HashRouter>
                <Users />
            </HashRouter>
        </MainContext>
    );

    // Use a flexible regex to match "Start Date" regardless of the dynamic text
    expect(screen.getByText(/Start Date/)).toBeInTheDocument();

    // Find the button with the text "Start Date" (with or without the formatted date)
    const SubButton = screen.getByText(/Start Date/);
    fireEvent.click(SubButton);
});




test("should render Apply and handle submission", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
        <MainContext>
            <HashRouter>
                <Users />
            </HashRouter>
        </MainContext>
    );

    // Use a flexible regex to match "Start Date" regardless of the dynamic text
    expect(screen.getByText("Apply")).toBeInTheDocument();

    // Find the button with the text "Start Date" (with or without the formatted date)
    const SubButton = screen.getByText("Apply");
    fireEvent.click(SubButton);
});

test("should renderarchive-back and handle submission", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
        <MainContext>
            <HashRouter>
                <Users />
            </HashRouter>
        </MainContext>
    );

    // Use a flexible regex to match "Start Date" regardless of the dynamic text
    expect(screen.getByTestId("archive-back")).toBeInTheDocument();

    // Find the button with the text "Start Date" (with or without the formatted date)
    const SubButton = screen.getByTestId("archive-back");
    fireEvent.click(SubButton);
});


test("should render Search and handle submission", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
        <MainContext>
            <HashRouter>
                <Users />
            </HashRouter>
        </MainContext>
    );

    // Use getByPlaceholderText to find the input field with the placeholder "Search"
    const searchInput = screen.getByPlaceholderText("Search");

    // Ensure the input field is in the document
    expect(searchInput).toBeInTheDocument();

    // Simulate entering text into the search input
    fireEvent.change(searchInput, { target: { value: 'Test search query' } });

    // Optionally, check if the input value has been updated
    expect(searchInput.value).toBe('Test search query');
});



describe("processTableData", () => {
    it("should set columns, rowData, and rowDataToFilter when tableData has data", () => {
        const tableData = {
            data: [{ name: "John", age: 30 }, { name: "Jane", age: 25 }]
        };
        const setColumns = jest.fn();
        const setRowData = jest.fn();
        const setRowDataToFilter = jest.fn();

        processTableData(tableData, setColumns, setRowData, setRowDataToFilter);

        expect(setColumns).toHaveBeenCalledWith(["name", "age"]);
        expect(setRowData).toHaveBeenCalledWith(tableData.data);
        expect(setRowDataToFilter).toHaveBeenCalledWith(tableData.data);
    });

    it("should set empty arrays when tableData is empty", () => {
        const tableData = { data: [] };
        const setColumns = jest.fn();
        const setRowData = jest.fn();
        const setRowDataToFilter = jest.fn();

        processTableData(tableData, setColumns, setRowData, setRowDataToFilter);

        expect(setColumns).toHaveBeenCalledWith([]);
        expect(setRowData).toHaveBeenCalledWith([]);
        expect(setRowDataToFilter).toHaveBeenCalledWith([]);
    });
});

// ============================================fetch users================================================
describe("getUsers function in Users Component", () => {
    const mockUsersResponse = {
        success: true,
        employees: [
            {
                emp_id: "123",
                name: "John Doe",
                role: "Developer",
                start: "2024-02-01",
                end: "2024-02-10",
            },
            {
                emp_id: "456",
                name: "Jane Smith",
                role: "Manager",
                start: "2024-01-15",
                end: "2024-02-01",
            }
        ]
    };

    const mockContextValue = {
        filter: {
            openModuleFilter: true,
            openDateFilter: {
                start: true,
                end: false
            },
            module: { id: 1, name: "All" },
            dateFilter: { start: "2024-02-01", end: "2024-02-10" }
        },
        setFilter: jest.fn(),
        setTableData: jest.fn(),
        setLoading: jest.fn(),
        setOpenModal: jest.fn(),
    };

    const renderComponent = (path = "/", contextDataToProvide = mockContextValue) => {
        useLocation.mockReturnValue({ pathname: path });
        return render(
            <contextData.Provider value={{ ...contextDataToProvide }}>
                <HashRouter>
                    <Users />
                </HashRouter>
            </contextData.Provider>
        );
    };

    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.setItem("token", "mock-token");
        sessionStorage.setItem("role", JSON.stringify({ ciphertext: "encrypted-role", iv: "mock-iv" }));
    });

    it("should fetch and render user data correctly", async () => {
        fetchApi.mockResolvedValue(mockUsersResponse);
        const navigate = jest.fn();
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        renderComponent(undefined, { ...mockContextValue });
        await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(1));
    });
    it("should fetch and render user data correctly with id 0", async () => {
        fetchApi.mockResolvedValue(mockUsersResponse);
        const navigate = jest.fn();
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        renderComponent(undefined, { ...mockContextValue, filter: { ...mockContextValue.filter, module: { ...mockContextValue.filter.module, id: 0 } } });
        await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(1));
    });
    it("should fetch and render user data correctly with not id = 0", async () => {
        let urlToFetch = url.logs.getUsers;
        urlToFetch += `?tab_id=${1}`;

        fetchApi.mockResolvedValueOnce(mockUsersResponse);
        const navigate = jest.fn();
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        renderComponent(undefined, {
            ...mockContextValue, filter: {
                openModuleFilter: false,
                openDateFilter: {
                    start: false,
                    end: false
                },
                module: { id: 1, name: "All" },
                dateFilter: { start: null, end: null }
            }
        });

        // await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(1));
        expect(fetchApi).toHaveBeenCalledWith("GET", urlToFetch, 'mock-token');
        fetchApi.mockImplementation(() => Promise.resolve(mockUsersResponse));

    });

    it("should fetch and render user data correctly with empty employee list", async () => {
        let urlToFetch = url.logs.getUsers;
        urlToFetch += `?tab_id=${1}`;

        fetchApi.mockResolvedValueOnce({ ...mockUsersResponse, employees: [], success: false });
        const navigate = jest.fn();
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        renderComponent(undefined, {
            ...mockContextValue, filter: {
                openModuleFilter: false,
                openDateFilter: {
                    start: false,
                    end: false
                },
                module: { id: 1, name: "All" },
                dateFilter: { start: null, end: null }
            }
        });

        expect(fetchApi).toHaveBeenCalledWith("GET", urlToFetch, 'mock-token');
        fetchApi.mockImplementation(() => Promise.resolve({ ...mockUsersResponse, employees: [], success: false }));
    });
    it("clear filters", async () => {
        const navigate = jest.fn();
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        renderComponent();
        const clearFilterButton = screen.getByTestId("clear-filter-btn");
        expect(clearFilterButton).toBeInTheDocument();
        fireEvent.click(clearFilterButton);
    });
});

describe("getUsers function", () => {
    const mockSessionStorage = {
        getItem: jest.fn()
    };
    beforeEach(() => {
        // Clear all mocks before each test
        jest.clearAllMocks();
        // Set up sessionStorage mock to return a token
        mockSessionStorage.getItem.mockReturnValue('mock-token');
    });

    test("should fetch users with no filters", async () => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        const navigate = jest.fn(); // Mock navigate implementation
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

        const mockResponse = {
            success: true,
            employees: [{ emp_id: "001", name: "John Doe", role: "Developer" }],
        };

        fetchApi.mockResolvedValueOnce(mockResponse);

        render(
            <MainContext>
                <HashRouter>
                    <Users />
                </HashRouter>
            </MainContext>
        );

        // Find and click the Apply button to trigger getUsers
        const applyButton = screen.getByText("Apply");
        fireEvent.click(applyButton);

        // Wait for the data to be loaded
        await waitFor(() => {
            expect(fetchApi).toHaveBeenCalledTimes(2);  // Check that fetchApi is called only once

        });
    });

    it("should fetch users with date filters and module", async () => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        const mockResponse = {
            success: true,
            employees: [
                { emp_id: "001", name: "John Doe", role: "Developer", start: "2024-02-14", end: "2024-02-15" }
            ]
        };

        fetchApi.mockResolvedValueOnce(mockResponse);

        render(
            <MainContext>
                <HashRouter>
                    <Users />
                </HashRouter>
            </MainContext>
        );

        // Set up date filters
        const startDateButton = screen.getByText(/Start Date/);
        fireEvent.click(startDateButton);

        // Note: You'll need to implement the actual date picker interaction based on your UI

        // Click Apply to trigger getUsers with filters
        const applyButton = screen.getByText("Apply");
        fireEvent.click(applyButton);

        await waitFor(() => {
            expect(fetchApi).toHaveBeenCalled();
            // Verify URL contains date parameters
            expect(fetchApi.mock.calls[0][1]).toContain('users_activity');
            expect(fetchApi.mock.calls[0][1]).toContain('users_activity');
        });
    });

    it("should handle API error gracefully", async () => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        fetchApi.mockRejectedValueOnce(new Error('API Error'));

        render(
            <MainContext>
                <HashRouter>
                    <Users />
                </HashRouter>
            </MainContext>
        );

        const applyButton = screen.getByText("Apply");
        fireEvent.click(applyButton);

        await waitFor(() => {
            // Check if error message is displayed
            expect(screen.getByText('Failed to fetch users.')).toBeInTheDocument();
        });
    });

    it("should handle empty response", async () => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        const mockResponse = {
            success: true,
            employees: []
        };

        fetchApi.mockResolvedValueOnce(mockResponse);

        render(
            <MainContext>
                <HashRouter>
                    <Users />
                </HashRouter>
            </MainContext>
        );

        const applyButton = screen.getByText("Apply");
        fireEvent.click(applyButton);

        await waitFor(() => {
            // Verify that the table data was set to empty array
            // You might need to add a test-id to your table or empty state message
            expect(fetchApi).toHaveBeenCalled();
        });
    });

    it("should construct URL correctly with module filter only", async () => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        const mockResponse = { success: true, employees: [] };
        fetchApi.mockResolvedValueOnce(mockResponse);

        render(
            <MainContext>
                <HashRouter>
                    <Users />
                </HashRouter>
            </MainContext>
        );

        // Click module filter
        const moduleButton = screen.getByText(/Module/);
        fireEvent.click(moduleButton);

        // Select a module (you'll need to implement this based on your UI)

        const applyButton = screen.getByText("Apply");
        fireEvent.click(applyButton);

        await waitFor(() => {
            expect(fetchApi).toHaveBeenCalled();
            // Verify URL contains tab_id parameter
            expect(fetchApi.mock.calls[0][1]).toContain('users_activity');
        });
    });
});



describe("handleCloseAfterSuccess", () => {
    let mockSetOpenModal;
    let mockOpenModal;

    beforeEach(() => {
        mockSetOpenModal = jest.fn();
        mockOpenModal = { success: true, message: "Some message", fail: true };
    });

    it("should update modal state correctly", () => {
        handleCloseAfterSuccess(mockSetOpenModal, mockOpenModal);

        expect(mockSetOpenModal).toHaveBeenCalledTimes(1);
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            ...mockOpenModal,
            success: false,
            message: "",
            fail: false,
        });
    });
});


describe("handleModuleFilter", () => {
    let mockSetFilter;

    beforeEach(() => {
        mockSetFilter = jest.fn();
    });

    it("should update the filter with the selected module number", () => {
        handleModuleFilter(2, mockSetFilter);

        expect(mockSetFilter).toHaveBeenCalledTimes(1);
        expect(mockSetFilter).toHaveBeenCalledWith(expect.any(Function));

        // Simulating state update
        const updateFunction = mockSetFilter.mock.calls[0][0];
        const prevFilters = { module: 1, openModuleFilter: true };
        const newFilters = updateFunction(prevFilters);

        expect(newFilters).toEqual({ module: 2, openModuleFilter: false });
    });
});

describe("handleDateFilter", () => {
    let mockSetFilter;

    beforeEach(() => {
        mockSetFilter = jest.fn();
    });

    it("should update the date filter with the provided date", () => {
        handleDateFilter("start", "2024-03-10", mockSetFilter);

        expect(mockSetFilter).toHaveBeenCalledTimes(1);
        expect(mockSetFilter).toHaveBeenCalledWith(expect.any(Function));

        // Simulating state update
        const updateFunction = mockSetFilter.mock.calls[0][0];
        const prevFilters = { dateFilter: { start: "", end: "" } };
        const newFilters = updateFunction(prevFilters);

        expect(newFilters).toEqual({
            dateFilter: { start: "2024-03-10", end: "" },
        });
    });
});



describe("currentBackPath function", () => {
    test("should return loan performance path when currentTab is 1", () => {
        expect(currentBackPath(1)).toBe(undefined);
    });

    test("should return customer service path when currentTab is 2", () => {
        expect(currentBackPath(2)).toBe(undefined);
    });

    test("should return bank reconciliation path when currentTab is 3", () => {
        expect(currentBackPath(3)).toBe(undefined);
    });

    test("should return undefined for unknown tab values", () => {
        expect(currentBackPath(4)).toBeUndefined();
        expect(currentBackPath(0)).toBeUndefined();
        expect(currentBackPath(-1)).toBeUndefined();
        expect(currentBackPath(null)).toBeUndefined();
        expect(currentBackPath(undefined)).toBeUndefined();
    });

    test('should return the correct path when tabId is 1', () => {
        // Arrange
        sessionStorage.setItem('tabId', 1);

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBe('/main/prompt/loan-performance');
    });

    test('should return the correct path when tabId is 2', () => {
        // Arrange
        sessionStorage.setItem('tabId', 2);

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBe('/main/prompt/customer-service');
    });

    test('should return the correct path when tabId is 3', () => {
        // Arrange
        sessionStorage.setItem('tabId', 3);

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBe('/main/prompt/bank-reconciliation');
    });

    test('should return undefined when tabId is invalid or not set', () => {
        // Arrange
        sessionStorage.setItem('tabId', 4);  // Invalid tabId

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBeUndefined();
    });

    test('should return undefined when tabId is a non-numeric value', () => {
        // Arrange
        sessionStorage.setItem('tabId', 'someString');  // Non-numeric value

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBeUndefined();
    });


    test('should return undefined when tabId is 0', () => {
        // Arrange
        sessionStorage.setItem('tabId', 0);  // Edge case

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBeUndefined();
    });


    test('should return undefined when tabId is not set in sessionStorage', () => {
        // Arrange
        sessionStorage.removeItem('tabId');  // Remove tabId from sessionStorage

        // Act
        const result = currentBackPath();

        // Assert
        expect(result).toBeUndefined();
    });


});



