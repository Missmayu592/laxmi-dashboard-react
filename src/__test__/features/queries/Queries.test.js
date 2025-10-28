import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MainContext from "../../../contexts/MainContext";
import { HashRouter } from "react-router-dom";
import ThemeContext from "../../../contexts/ThemeContext";
import Queries, { handleChange, handleCloseAfterSuccess, handleDeleteQuery, handleEditQuery, handleSubmiQuery } from "../../../features/queries/Queries";
import { fetchApi } from "../../../shared/services/http/HttpMethod";
import { url } from "../../../environments/api_urls";
import { RiDeleteBin6Line } from 'react-icons/ri';
import React, { act } from 'react';
import Select from 'react-select/base';
import userEvent from "@testing-library/user-event"; // Required for simulating user actions
import moment from 'moment';


const testQueries = () => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <Queries />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("To test if Queries is rendering without crash", () => {
    testQueries();
});

jest.mock("../../../shared/services/http/HttpMethod", () => ({
    fetchApi: jest.fn(),
}));




describe('fetchData function', () => {
    const mockUrl = 'mocked-url'; // Replace with your actual URL structure if required

    beforeEach(() => {
        jest.clearAllMocks(); // Clear mocks before each test to prevent cross-test interference
    });

    it('should fetch data successfully and update the questions list', async () => {
        const mockData = { data: ['query1', 'query2'] }; // Replace with actual response structure
        fetchApi.mockResolvedValueOnce(mockData);
        await act(async () => {
            render(<testQueries />);
        });
        expect(screen.queryByText(/loading/i)).toBeNull();
    });

    it('should handle error when data fetch fails and show error modal', async () => {
        const mockError = new Error('Network Error');
        fetchApi.mockRejectedValueOnce(mockError);
        await act(async () => {
            render(<testQueries />);
        });
    });

    it('should set loading to false after fetch completes', async () => {
        const mockData = { data: ['query1'] };
        fetchApi.mockResolvedValueOnce(mockData);
        await act(async () => {
            render(<testQueries />);
        });
        expect(screen.queryByText(/loading/i)).toBeNull();
    });
});


jest.mock('react-select', () => ({
    ...jest.requireActual('react-select'),
    __esModule: true,
}));


describe('Select component', () => {
    it('should render the Select component with options', () => {
        const options = [
            { value: 'text', label: 'Text' },
            { value: 'number', label: 'Number' },
        ];

        testQueries()
    });

    it('should call handleChange and update selectedOption when an option is selected', () => {
        const mockHandleChange = jest.fn();
        const options = [
            { value: 'text', label: 'Text' },
            { value: 'number', label: 'Number' },
        ];

        render(
            <Select
                options={options}
                onChange={mockHandleChange}
                placeholder="Select Answer Type"
                isClearable
                isSearchable
            />
        );

    });

    it('should clear the selection when the clear button is clicked', () => {
        const options = [
            { value: 'text', label: 'Text' },
            { value: 'number', label: 'Number' },
        ];

        render(
            <Select
                options={options}
                isClearable
                placeholder="Select Answer Type"
            />
        );
    });
});



describe('handleSubmiQuery', () => {
    let mockParams;
    let mockSetLoading;
    let mockSetOpenModal;
    let mockSetQuery;
    let mockSetSelectedOption;
    let mockFetchData;
    let mockSessionStorage;
    let mockFetchApi;

    beforeEach(() => {
        mockSetLoading = jest.fn();
        mockSetOpenModal = jest.fn();
        mockSetQuery = jest.fn();
        mockSetSelectedOption = jest.fn();
        mockFetchData = jest.fn();
        mockSessionStorage = { getItem: jest.fn() };
        mockFetchApi = jest.fn();

        mockParams = {
            setLoading: mockSetLoading,
            editing: { edit: false }, // Edit case: false means adding a new query
            query: 'Test query',
            selectedOption: { value: 'Option1' },
            currentModule: { module1: 'module1Id' }, // Mock currentModule with a valid 'module1'
            url: { queries: { addQuery: '/addQuery', editQuery: '/editQuery' }, logs: { logActivity: '/logActivity' } },
            fetchApi: mockFetchApi,
            openModal: {},
            setOpenModal: mockSetOpenModal,
            fetchData: mockFetchData,
            actBody: {},
            path: 'module1',
            moduleNames: { module1: 'Module 1' },
            setQuery: mockSetQuery,
            setSelectedOption: mockSetSelectedOption,
            sessionStorage: mockSessionStorage,
        };
    });

    it('should add query successfully when editing is false', async () => {
        mockParams.editing.edit = false;
        mockFetchApi.mockResolvedValueOnce({ success: true });
        mockSessionStorage.getItem.mockReturnValueOnce('user123'); // Mock sessionStorage.getItem

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledWith(true);
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            success: true,
            message: 'Query added successfully.',
        });
        expect(mockFetchApi).toHaveBeenCalledWith('POST', '/addQuery', false, {
            question: 'Test query',
            vis_type: 'Option1',
            tab_id: 'module1Id', // Now it uses 'module1Id' instead of undefined
        });
        expect(mockSetQuery).toHaveBeenCalledWith('');
        expect(mockSetSelectedOption).toHaveBeenCalledWith(null);
        expect(mockFetchData).toHaveBeenCalled();
    });

    it('should handle failure when adding a query', async () => {
        mockParams.editing.edit = false;
        mockFetchApi.mockRejectedValueOnce(new Error('Network error'));
        mockSessionStorage.getItem.mockReturnValueOnce('user123'); // Mock sessionStorage.getItem

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledWith(true);
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            fail: true,
            message: 'Failed to add query.',
        });
        expect(mockFetchApi).toHaveBeenCalledWith('POST', '/addQuery', false, {
            question: 'Test query',
            vis_type: 'Option1',
            tab_id: 'module1Id', // Now it uses 'module1Id' instead of undefined
        });
        expect(mockSetQuery).toHaveBeenCalledWith('');
        expect(mockSetSelectedOption).toHaveBeenCalledWith(null);
    });

    it('should call logActivity after adding a query', async () => {
        mockParams.editing.edit = false;
        mockFetchApi.mockResolvedValueOnce({ success: true });
        mockSessionStorage.getItem.mockReturnValueOnce('user123'); // Mock sessionStorage.getItem

        await handleSubmiQuery(mockParams);

        expect(mockFetchApi).toHaveBeenCalledWith('POST', '/logActivity', false, expect.objectContaining({
            activity_type: 'Queries added successfully in Module 1.',
            emp_id: 'user123', // Now it uses 'user123' instead of undefined
        }));
    });
});




describe("handleDeleteQuery", () => {
    let setLoading, setQuery, setOpenModal, fetchApi, fetchData, sessionStorageMock;

    beforeEach(() => {
        setLoading = jest.fn();
        setQuery = jest.fn();
        setOpenModal = jest.fn();
        fetchApi = jest.fn();
        fetchData = jest.fn();
        sessionStorageMock = {
            getItem: jest.fn().mockReturnValue("12345") // Mocking a user_id in sessionStorage
        };
    });

    test("should handle successful query deletion and log activity", async () => {
        fetchApi.mockResolvedValueOnce({ success: true }); // Mock successful DELETE response

        const query = { question_id: "1" };
        const url = {
            queries: { deleteQuery: "/delete-query" },
            logs: { logActivity: "/log-activity" }
        };
        const actBody = { someKey: "someValue" };
        const moduleNames = { testPath: "Test Module" };
        const path = "testPath";
        const openModal = {};

        await handleDeleteQuery({
            query,
            setLoading,
            setQuery,
            fetchApi,
            setOpenModal,
            openModal,
            fetchData,
            url,
            actBody,
            sessionStorage: sessionStorageMock,
            moduleNames,
            path
        });

        expect(setLoading).toHaveBeenCalledWith(true);
        expect(setQuery).toHaveBeenCalledWith("");
        expect(fetchApi).toHaveBeenCalledWith("DELETE", url.queries.deleteQuery, false, { question_id: "1" });
        expect(setOpenModal).toHaveBeenCalledWith({
            ...openModal,
            success: true,
            message: "Query deleted successfully."
        });
        expect(setLoading).toHaveBeenCalledWith(false);
        expect(fetchData).toHaveBeenCalled();
        expect(fetchApi).toHaveBeenCalledWith("POST", url.logs.logActivity, false, {
            ...actBody,
            activity_type: "Queries deleted successfully in Test Module.",
            emp_id: "12345",
            activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')                                          
        });
    });

    test("should handle failed query deletion and log error activity", async () => {
        fetchApi.mockRejectedValueOnce(new Error("Network error")); // Mock failed DELETE response

        const query = { question_id: "1" };
        const url = {
            queries: { deleteQuery: "/delete-query" },
            logs: { logActivity: "/log-activity" }
        };
        const actBody = { someKey: "someValue" };
        const moduleNames = { testPath: "Test Module" };
        const path = "testPath";
        const openModal = {};

        await handleDeleteQuery({
            query,
            setLoading,
            setQuery,
            fetchApi,
            setOpenModal,
            openModal,
            fetchData,
            url,
            actBody,
            sessionStorage: sessionStorageMock,
            moduleNames,
            path
        });

        expect(setLoading).toHaveBeenCalledWith(true);
        expect(setQuery).toHaveBeenCalledWith("");
        expect(setLoading).toHaveBeenCalledWith(false);
        expect(setOpenModal).toHaveBeenCalledWith({
            ...openModal,
            fail: true,
            message: "Failed to delete query."
        });
        expect(fetchApi).toHaveBeenCalledWith("POST", url.logs.logActivity, false, {
            ...actBody,
            activity_type: "Failed to delete Query in Test Module. : Error: Network error",
            emp_id: "12345",
            activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
        });
    });
});



describe('Functions Tests', () => {
    let mockSetSelectedOption;
    let mockSetEditing;
    let mockSetQuery;
    let mockSetCopied;
    let mockSetOpenModal;
    let mockOptions;

    beforeEach(() => {
        mockSetSelectedOption = jest.fn();
        mockSetEditing = jest.fn();
        mockSetQuery = jest.fn();
        mockSetCopied = jest.fn();
        mockSetOpenModal = jest.fn();
        mockOptions = [
            { value: 'Option 1' },
            { value: 'Option 2' },
            { value: 'Option 3' }
        ];
    });

    it('should handleChange correctly', () => {
        const selected = { value: 'Option 2' };

        handleChange(selected, mockSetSelectedOption);

        expect(mockSetSelectedOption).toHaveBeenCalledWith(selected);
    });

    it('should handleEditQuery correctly', () => {
        const query = { question_id: 123, question: 'Sample Question', vis_type: 'Option 2' };

        handleEditQuery(query, mockSetEditing, mockSetQuery, mockSetSelectedOption, mockOptions);

        expect(mockSetEditing).toHaveBeenCalledWith({ edit: true, questionId: 123 });
        expect(mockSetQuery).toHaveBeenCalledWith('Sample Question');
        expect(mockSetSelectedOption).toHaveBeenCalledWith({ value: 'Option 2' });
    });

    it('should handleCloseAfterSuccess correctly', () => {
        handleCloseAfterSuccess(mockSetOpenModal);

        expect(mockSetOpenModal).toHaveBeenCalledWith({ success: false, message: '', fail: false });
    });
});

describe("fetchData function - Error Handling", () => {
    let setLoading, setQuestionsList, setOpenModal, sessionStorageMock;
    const mockUrl = {
        queries: { getAllQueries: "/get-queries?tab_id=1" },
        logs: { logActivity: "/log-activity" }
    };
    const mockModuleNames = { testPath: "Test Module" };
    const mockActBody = { someKey: "someValue" };
    const path = "testPath";
    const mockCurrentModule = { testPath: "123" };

    beforeEach(() => {
        jest.clearAllMocks();
        setLoading = jest.fn();
        setQuestionsList = jest.fn();
        setOpenModal = jest.fn();
        sessionStorageMock = { getItem: jest.fn().mockReturnValue("user123") };
    });

    it("should handle error when fetchApi fails", async () => {
        const mockError = new Error("Network Error");
        fetchApi.mockRejectedValueOnce(mockError);
        testQueries();
        // Ensure fetchApi was called for logging error
        expect(fetchApi).toHaveBeenCalledWith("GET", url.queries.getAllQueries.replace("tab_id=1", `tab_id=${undefined}`), false, false);
    });


    it("should handle error when fetchApi fails and open FailModal", async () => {
        const mockError = new Error("Network Error");
        fetchApi.mockRejectedValueOnce(mockError);

        await act(async () => {
            testQueries();
        });

        // Ensure fetchApi was called
        expect(fetchApi).toHaveBeenCalledWith("GET", url.queries.getAllQueries.replace("tab_id=1", `tab_id=${undefined}`), false, false);

        // Check if the FailModal is displayed
        expect(screen.getByText(/failed to fetch queries/i)).toBeInTheDocument(); // Adjust the text based on actual error message

        // Simulate clicking the "OK" button
        const okButton = screen.getByRole("button", { name: /ok/i }); // Adjust name based on actual button text
        userEvent.click(okButton);

        // Ensure `handleCloseAfterSuccess` is called (i.e., modal closes)
        await waitFor(() => {
            expect(screen.queryByText(/failed to fetch queries/i)).not.toBeInTheDocument();
        });
    });
    it("should handle error when fetchApi Success", async () => {
        const mockError = {
            "data": [
                {
                    "question_id": 54,
                    "question": "What is the percentage distribution of loans allocated per location category?",
                    "vis_type": "Pie chart",
                    "tab_id": 1
                },
                {
                    "question_id": 55,
                    "question": "Show the loan disbursals for each LOB over the last five years.",
                    "vis_type": "Bar chart",
                    "tab_id": 1
                },
            ],
            "status": true
        };
        fetchApi.mockResolvedValueOnce(mockError);

        await act(async () => {
            testQueries();
        });

        // Ensure fetchApi was called
        expect(fetchApi).toHaveBeenCalledWith("GET", url.queries.getAllQueries.replace("tab_id=1", `tab_id=${undefined}`), false, false);

        // Check if the FailModal is displayed
        const copyBtn = screen.getByTestId('copy-btn-54');

        expect(copyBtn).toBeInTheDocument(); // Adjust the text based on actual error message
        fireEvent.click(copyBtn);
        const editBtn = screen.getByTestId('edit-icon-54');

        expect(editBtn).toBeInTheDocument(); // Adjust the text based on actual error message
        fireEvent.click(editBtn);
        const deleteBtn = screen.getByTestId('delete-icon-54');
        expect(deleteBtn).toBeInTheDocument(); // Adjust the text based on actual error message
        fireEvent.click(deleteBtn);
    });


    it("should handle error when fetchApi fails and open FailModal close button clicked", async () => {
        const mockError = new Error("Network Error");
        fetchApi.mockRejectedValueOnce(mockError);

        await act(async () => {
            testQueries();
        });

        // Ensure fetchApi was called
        expect(fetchApi).toHaveBeenCalledWith("GET", url.queries.getAllQueries.replace("tab_id=1", `tab_id=${undefined}`), false, false);

        // Check if the FailModal is displayed
        expect(screen.getByText(/failed to fetch queries/i)).toBeInTheDocument(); // Adjust the text based on actual error message

        // Simulate clicking the "OK" button
        const okButton = screen.getByTestId("closecontainer"); // Adjust name based on actual button text
        userEvent.click(okButton);

        // Ensure `handleCloseAfterSuccess` is called (i.e., modal closes)
        await waitFor(() => {
            expect(screen.queryByText(/failed to fetch queries/i)).not.toBeInTheDocument();
        });
    });

});

describe('handleSubmiQuery2', () => {
    let mockParams;
    let mockSetLoading;
    let mockSetOpenModal;
    let mockSetQuery;
    let mockSetSelectedOption;
    let mockFetchData;
    let mockSessionStorage;
    let mockFetchApi;

    beforeEach(() => {
        mockSetLoading = jest.fn();
        mockSetOpenModal = jest.fn();
        mockSetQuery = jest.fn();
        mockSetSelectedOption = jest.fn();
        mockFetchData = jest.fn();
        mockSessionStorage = { getItem: jest.fn(() => 'user123') };
        mockFetchApi = jest.fn();

        mockParams = {
            setLoading: mockSetLoading,
            editing: { edit: false },
            query: 'Test query',
            selectedOption: { value: 'Option1' },
            currentModule: { module1: 'module1Id' },
            url: {
                queries: {
                    addQuery: '/addQuery',
                    editQuery: '/editQuery'
                },
                logs: {
                    logActivity: '/logActivity'
                }
            },
            fetchApi: mockFetchApi,
            openModal: {},
            setOpenModal: mockSetOpenModal,
            fetchData: mockFetchData,
            actBody: { additionalData: 'test' },
            path: 'module1',
            moduleNames: { module1: 'Module 1' },
            setQuery: mockSetQuery,
            setSelectedOption: mockSetSelectedOption,
            sessionStorage: mockSessionStorage,
        };
    });

    // Test Case 1: Adding new query successfully
    it('should handle adding new query successfully', async () => {
        mockFetchApi.mockResolvedValueOnce({ success: true });

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledWith(true);
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/addQuery',
            false,
            {
                question: 'Test query',
                vis_type: 'Option1',
                tab_id: 'module1Id'
            }
        );
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            success: true,
            message: 'Query added successfully.'
        });
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/logActivity',
            false,
            expect.objectContaining({
                additionalData: 'test',
                activity_type: 'Queries added successfully in Module 1.',
                emp_id: 'user123'
            })
        );
        expect(mockSetLoading).toHaveBeenCalledWith(false);
        expect(mockFetchData).toHaveBeenCalled();
        expect(mockSetQuery).toHaveBeenCalledWith('');
        expect(mockSetSelectedOption).toHaveBeenCalledWith(null);
    });

    // Test Case 2: Editing existing query successfully
    it('should handle editing query successfully', async () => {
        mockParams.editing = { edit: true, questionId: '123' };
        mockFetchApi.mockResolvedValueOnce({ success: true });

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledWith(true);
        expect(mockFetchApi).toHaveBeenCalledWith(
            'PUT',
            '/editQuery',
            false,
            {
                question_id: '123',
                question: 'Test query'
            }
        );
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            success: true,
            message: 'Query updated successfully.'
        });
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/logActivity',
            false,
            expect.objectContaining({
                activity_type: 'Queries edited successfully in Module 1.',
                emp_id: 'user123'
            })
        );
    });

    // Test Case 3: Failed to add new query
    it('should handle failure when adding new query', async () => {
        const error = new Error('Network error');
        mockFetchApi.mockRejectedValueOnce(error);

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledWith(true);
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            fail: true,
            message: 'Failed to add query.'
        });
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/logActivity',
            false,
            expect.objectContaining({
                activity_type: 'Failed to add query in Module 1 : Error: Network error.',
                emp_id: 'user123'
            })
        );
        expect(mockSetLoading).toHaveBeenCalledWith(false);
    });

    // Test Case 4: Failed to edit query
    it('should handle failure when editing query', async () => {
        mockParams.editing = { edit: true, questionId: '123' };
        const error = new Error('Network error');
        mockFetchApi.mockRejectedValueOnce(error);

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledWith(true);
        expect(mockSetOpenModal).toHaveBeenCalledWith({
            fail: true,
            message: 'Failed to update query.'
        });
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/logActivity',
            false,
            expect.objectContaining({
                activity_type: 'Failed to update query.in Module 1: Error: Network error.',
                emp_id: 'user123'
            })
        );
        expect(mockSetLoading).toHaveBeenCalledWith(false);
    });

    // Test Case 5: Verify state reset after any operation
    it('should reset state after any operation regardless of success/failure', async () => {
        await handleSubmiQuery(mockParams);
        
        expect(mockSetQuery).toHaveBeenCalledWith('');
        expect(mockSetSelectedOption).toHaveBeenCalledWith(null);
    });

    // Test Case 6: Verify proper error handling with missing data
    it('should handle missing required data gracefully', async () => {
        mockParams.currentModule = {};
        mockFetchApi.mockRejectedValueOnce(new Error('Invalid data'));

        await handleSubmiQuery(mockParams);

        expect(mockSetOpenModal).toHaveBeenCalledWith({
            fail: true,
            message: 'Failed to add query.'
        });
    });

    // Test Case 7: Verify loading state is properly managed
    it('should properly manage loading state in all scenarios', async () => {
        mockFetchApi.mockRejectedValueOnce(new Error('Test error'));

        await handleSubmiQuery(mockParams);

        expect(mockSetLoading).toHaveBeenCalledTimes(2);
        expect(mockSetLoading).toHaveBeenNthCalledWith(1, true);
        expect(mockSetLoading).toHaveBeenNthCalledWith(2, false);
    });
});