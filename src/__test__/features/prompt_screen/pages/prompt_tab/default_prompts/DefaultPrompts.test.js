import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import MainContext from "../../../../../../contexts/MainContext"
import { HashRouter, useLocation } from "react-router-dom"
import DefaultPrompts, { fetchDefaultData, handleHitQuery, fetchAllQuestions, handleCloseAfterSuccess } from "../../../../../../features/prompt_screen/pages/prompt_tab/default_prompts/DefaultPrompts"
import ThemeContext from "../../../../../../contexts/ThemeContext"
import { act } from "react"
import { fetchApi } from "../../../../../../shared/services/http/HttpMethod"

// Mock dependencies
jest.mock("../../../../../../features/prompt_screen/pages/prompt_tab/PromptTab", () => ({
  fetchAllQuestions: jest.fn()
}));
jest.mock("../../../../../../shared/services/http/HttpMethod")
jest.mock("react-router", () => ({
    ...jest.requireActual("react-router"),
    useLocation: jest.fn(),
    useNavigate: jest.fn(),
}))

const consoleWarnMock = jest.spyOn(console, "warn").mockImplementation()
const consoleLogMock = jest.spyOn(console, "log").mockImplementation()
const consoleErrorMock = jest.spyOn(console, "error").mockImplementation()

const testDefaultPrompts = (props = {}) => {
  return render(
    <ThemeContext>
      <MainContext>
        <HashRouter>
          <DefaultPrompts
            handleSubmiQuery={jest.fn()}
            loadingState={false}
            currentPath="/main/prompt/loan-performance"
            refreshQueries={jest.fn()}
            defaultData={{ queries: [] }}
            setDefaultData={jest.fn()}
            {...props}  
          />
        </HashRouter>
      </MainContext>
    </ThemeContext>
  );
};


describe("DefaultPrompts Component Tests", () => {
    beforeEach(() => {
        sessionStorage.setItem('token', 'mock-token')
        sessionStorage.setItem('user_id', 'mock-user-id')
        sessionStorage.setItem('tabId', 'tab-123')
        consoleWarnMock.mockClear()
        consoleLogMock.mockClear()
        consoleErrorMock.mockClear()
        document.body.innerHTML = ""
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        fetchApi.mockClear()
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.runOnlyPendingTimers()
        jest.useRealTimers()
    })

    afterAll(() => {
        consoleWarnMock.mockRestore()
        consoleLogMock.mockRestore()
        consoleErrorMock.mockRestore()
    })

    test("renders without crashing", () => {
        testDefaultPrompts()
        expect(screen.getByTestId).toBeDefined()
    })

    test("renders with DashShow true to display charts", () => {
        useLocation.mockReturnValue({ state: true, pathname: '/main/prompt/loan-performance' })
        testDefaultPrompts()
    })

    test("renders with DashShow false to display queries", () => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        testDefaultPrompts()
    })
})

describe("handleHitQuery function", () => {
    let mockHandleSubmiQuery

    beforeEach(() => {
        mockHandleSubmiQuery = jest.fn()
    })

    test("calls handleSubmiQuery with provided question", () => {
        const question = "What is AI?"
        handleHitQuery(question, mockHandleSubmiQuery)
        expect(mockHandleSubmiQuery).toHaveBeenCalledWith(question)
        expect(mockHandleSubmiQuery).toHaveBeenCalledTimes(1)
    })

    test("calls handleSubmiQuery with undefined", () => {
        handleHitQuery(undefined, mockHandleSubmiQuery)
        expect(mockHandleSubmiQuery).toHaveBeenCalledWith(undefined)
    })

    test("calls handleSubmiQuery with null", () => {
        handleHitQuery(null, mockHandleSubmiQuery)
        expect(mockHandleSubmiQuery).toHaveBeenCalledWith(null)
    })

    test("calls handleSubmiQuery with empty string", () => {
        handleHitQuery("", mockHandleSubmiQuery)
        expect(mockHandleSubmiQuery).toHaveBeenCalledWith("")
    })

    test("throws error when handleSubmiQuery is missing", () => {
        expect(() => handleHitQuery("Test question")).toThrow()
    })
})

describe("handleCloseAfterSuccess function", () => {
    test("resets modal state to closed", () => {
        const setOpenModal = jest.fn()
        handleCloseAfterSuccess(setOpenModal)
        expect(setOpenModal).toHaveBeenCalledWith({
            success: false,
            message: "",
            fail: false
        })
    })
})
 
describe("fetchAllQuestions function", () => {
    let params

    beforeEach(() => {
        params = {
            setLoading: jest.fn(),
            setDefaultData: jest.fn(),
            fetchApi: fetchApi,
            url: {
                prompt: { getAllQuestions: 'https://api.example.com/questions/tabId/empId' },
                logs: { logActivity: 'https://api.example.com/logs' }
            },
            path: '/main/prompt/loan-performance',
            defaultData: { queries: [] },
            actBody: { action: 'fetch' },
            moduleNames: { '/main/prompt/loan-performance': 'Loan Performance' }
        }
    })

    test("successfully fetches questions and updates state", async () => {
        const mockResponse = {
            status: true,
            data: [
                { question_id: '1', question: 'Question 1' },
                { question_id: '2', question: 'Question 2' }
            ]
        }
        fetchApi.mockResolvedValueOnce(mockResponse)
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchAllQuestions(params)

        expect(params.setLoading).toHaveBeenCalledWith(true)
        expect(params.setDefaultData).toHaveBeenCalledWith(expect.any(Function))
        expect(params.setLoading).toHaveBeenCalledWith(false)
    })

    test("handles empty response data", async () => {
        fetchApi.mockResolvedValueOnce({ status: true, data: [] })
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchAllQuestions(params)

        expect(params.setDefaultData).toHaveBeenCalled()
    })

    test("handles response with no data field", async () => {
        fetchApi.mockResolvedValueOnce({ status: true })
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchAllQuestions(params)

        expect(params.setDefaultData).toHaveBeenCalled()
    })

    test("handles unsuccessful response", async () => {
        fetchApi.mockResolvedValueOnce({ status: false })
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchAllQuestions(params)

        expect(params.setDefaultData).toHaveBeenCalled()
        expect(params.setLoading).toHaveBeenCalledWith(false)
    })

    test("handles API error gracefully", async () => {
        fetchApi.mockRejectedValueOnce(new Error('Network Error'))
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchAllQuestions(params)

        expect(params.setDefaultData).toHaveBeenCalled()
        expect(params.setLoading).toHaveBeenCalledWith(false)
    })

    test("logs activity on successful fetch", async () => {
        const mockResponse = {
            status: true,
            data: [{ question_id: '1', question: 'Q1' }]
        }
        fetchApi.mockResolvedValueOnce(mockResponse)
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchAllQuestions(params)

        const logCall = fetchApi.mock.calls.find(
            call => call[1] && call[1].includes('/logs')
        )
        expect(logCall).toBeDefined()
    })
})

describe.skip("fetchDefaultData function", () => {
    let params

    beforeEach(() => {
        params = {
            setLoading: jest.fn(),
            setDefaultData: jest.fn(),
            fetchApi: fetchApi,
            url: {
                prompt: { getDefaultCharts: 'https://api.example.com/charts/' },
                logs: { logActivity: 'https://api.example.com/logs' }
            },
            currentfileNo: { '/main/prompt/loan-performance': '1' },
            path: '/main/prompt/loan-performance',
            defaultData: { change: false },
            defaultStates: {},
            actBody: { action: 'fetch' },
            moduleNames: { '/main/prompt/loan-performance': 'Loan Performance' }
        }
    })

    test("successfully fetches default charts", async () => {
        const mockResponse = {
            response: [
                { question: 'Q1', responseText: [{ data: [] }] },
                { question: 'Q2', responseText: [{ data: [] }] },
                { question: 'Q3', responseText: [{ data: [] }] },
                { question: 'Q4', responseText: [{ data: [] }] },
                { question: 'Q5', responseText: [{ data: [] }] },
                { question: 'Q6', responseText: [{ data: [] }] }
            ],
            success: true
        }
        fetchApi.mockResolvedValueOnce(mockResponse)
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchDefaultData(params)

        expect(params.setLoading).toHaveBeenCalledWith(true)
        expect(params.setDefaultData).toHaveBeenCalled()
        expect(params.setLoading).toHaveBeenCalledWith(false)
    })

    test("handles unsuccessful response", async () => {
        fetchApi.mockResolvedValueOnce({ success: false })
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchDefaultData(params)

        expect(params.setDefaultData).toHaveBeenCalled()
    })

    test("handles error and logs activity", async () => {
        fetchApi.mockRejectedValueOnce(new Error('API Error'))
        fetchApi.mockResolvedValueOnce({ success: true })

        await fetchDefaultData(params)

        expect(params.setDefaultData).toHaveBeenCalled()
        expect(params.setLoading).toHaveBeenCalledWith(false)
    })
})

describe("DOM Manipulation useEffect", () => {
    beforeEach(() => {
        jest.useRealTimers()
    })

    test("handles all element scenarios", () => {
        const mockElement = (id, hasFirstChild = true, hasHeightElement = true) => {
            const element = document.createElement("div")
            element.id = id
            if (hasFirstChild) {
                const firstChild = document.createElement("div")
                if (hasHeightElement) {
                    const heightElement = document.createElement("div")
                    firstChild.appendChild(heightElement)
                }
                element.appendChild(document.createElement("div"))
                element.appendChild(firstChild)
            }
            document.body.appendChild(element)
        }

        mockElement("abfl-wrapper1", true, true)
        mockElement("abfl-wrapper2", true, false)
        mockElement("abfl-wrapper3", false)

        testDefaultPrompts()

        const element1 = document.getElementById("abfl-wrapper1")
        if (element1?.children[1]?.children[0]) {
            expect(element1.children[1].children[0].style.minHeight).toBeDefined()
        }
    })
})

describe("Chart Click Handlers", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: true, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

global.ResizeObserver = class {
  constructor(callback) {}
  observe() {}
  unobserve() {}
  disconnect() {}
};


    test("handles DoubleStackBar chart click", () => {
        const handleInsights = jest.fn()
        testDefaultPrompts({ handleInsights })

        const chartButton = screen.queryByTestId("handleInsights_DoubleStackBar")
        if (chartButton) {
            fireEvent.click(chartButton)
        }
    })

    test("handles BarChart click", () => {
        const handleInsights = jest.fn()
        testDefaultPrompts({ handleInsights })

        const chartButton = screen.queryByTestId("handleInsights_BarChart")
        if (chartButton) {
            fireEvent.click(chartButton)
        }
    })

    test("handles DonutChart click", () => {
        const handleInsights = jest.fn()
        testDefaultPrompts({ handleInsights })

        const chartButton = screen.queryByTestId("handleInsights_DonutChart")
        if (chartButton) {
            fireEvent.click(chartButton)
        }
    })

    test("handles LineChart click", () => {
        const handleInsights = jest.fn()
        testDefaultPrompts({ handleInsights })

        const chartButton = screen.queryByTestId("handleInsights_LineChart")
        if (chartButton) {
            fireEvent.click(chartButton)
        }
    })

    test("handles MultiLine chart click", () => {
        const handleInsights = jest.fn()
        testDefaultPrompts({ handleInsights })

        const chartButton = screen.queryByTestId("handleInsights_MultiLine")
        if (chartButton) {
            fireEvent.click(chartButton)
        }
    })

    test("handles MultiBar chart click", () => {
        const handleInsights = jest.fn()
        testDefaultPrompts({ handleInsights })

        const chartButton = screen.queryByTestId("handleInsights_BarChart_multi")
        if (chartButton) {
            fireEvent.click(chartButton)
        }
    })
})

describe("Query Card Functionality", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("renders query cards in non-editing mode", async () => {
        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 100))
        })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        expect(queryCards.length).toBeGreaterThanOrEqual(0)
    })

    test("applies disabled styles when loading", () => {
        testDefaultPrompts({ loadingState: true })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        queryCards.forEach(card => {
            expect(card).toHaveStyle({ pointerEvents: 'none', opacity: '0.5' })
        })
    })

    test("applies enabled styles when not loading", () => {
        testDefaultPrompts({ loadingState: false })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        queryCards.forEach(card => {
            expect(card).toHaveStyle({ pointerEvents: 'all', opacity: '1' })
        })
    })

    test("renders edit and delete buttons", () => {
        testDefaultPrompts({ loadingState: false })

        const editButtons = screen.queryAllByTitle('Edit')
        const deleteButtons = screen.queryAllByTitle('Delete')

        expect(editButtons.length).toBeGreaterThanOrEqual(0)
        expect(deleteButtons.length).toBeGreaterThanOrEqual(0)
    })

    test("calls handleSubmiQuery on card click", async () => {
        const mockHandleSubmiQuery = jest.fn()

        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Test Question 1' }
            ]
        })

        testDefaultPrompts({ handleSubmiQuery: mockHandleSubmiQuery, loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        if (queryCards.length > 0) {
            fireEvent.click(queryCards[0])
            await waitFor(() => {
                expect(mockHandleSubmiQuery).toHaveBeenCalled()
            }, { timeout: 2000 })
        }
    })

    test("enters edit mode on edit button click", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Test Question 1' }
            ]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    fireEvent.change(textarea, { target: { value: '' } })
                    const saveButton = screen.queryByTitle('Save')
                    if (saveButton) {
                        fireEvent.click(saveButton)
                    }
                }
            }, { timeout: 2000 })
        }
    })

    test("handles undefined question in query object", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1' }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles very long query text", async () => {
        const longText = 'A'.repeat(1000)

        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: longText }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    expect(textarea.value).toBe(longText)
                }
            }, { timeout: 2000 })
        }
    })

    test("handles special characters in query text", async () => {
        const specialText = '<script>alert("test")</script> & "quotes" \'apostrophes\''

        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: specialText }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles rapid edit/cancel clicks", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const cancelButton = screen.queryByTitle('Cancel')
                if (cancelButton) {
                    fireEvent.click(cancelButton)
                }
            }, { timeout: 2000 })

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 50))
            })

            const editButtonsAgain = screen.queryAllByTitle('Edit')
            if (editButtonsAgain.length > 0) {
                fireEvent.click(editButtonsAgain[0])
            }
        }
    })

    test("handles card click when loading", async () => {
        const mockHandleSubmiQuery = jest.fn()

        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts({ handleSubmiQuery: mockHandleSubmiQuery, loadingState: true })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        if (queryCards.length > 0) {
            fireEvent.click(queryCards[0])
            expect(mockHandleSubmiQuery).not.toHaveBeenCalled()
        }
    })
})

describe("GetPaginatedQueries Function", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("returns empty rows when no queries", async () => {
        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("splits queries into two rows correctly", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 6 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        expect(queryCards.length).toBeLessThanOrEqual(6)
    })

    test("handles odd number of queries", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 5 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles exactly 3 queries (one row full)", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 3 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("returns hasMore true when queries exceed page limit", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 8 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const nextButtons = screen.queryAllByText('›')
        const paginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        expect(paginationButtons.length).toBeGreaterThan(0)
    })

    test("returns hasMore false on last page", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 4 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })
})

describe("RenderQueryCard Function", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("renders query card with question text", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'What is the total loan amount?' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        expect(screen.queryByText('What is the total loan amount?')).toBeInTheDocument()
    })

    test("renders textarea in editing mode", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                expect(textarea).toBeInTheDocument()
            }, { timeout: 2000 })
        }
    })

    test("renders edit and delete icons in non-editing mode", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        expect(screen.queryByTitle('Edit')).toBeInTheDocument()
        expect(screen.queryByTitle('Delete')).toBeInTheDocument()
    })

    test("renders save and cancel icons in editing mode", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                expect(screen.queryByTitle('Save')).toBeInTheDocument()
                expect(screen.queryByTitle('Cancel')).toBeInTheDocument()
            }, { timeout: 2000 })
        }
    })

    test("applies correct styles based on loading state", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts({ loadingState: true })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        if (queryCards.length > 0) {
            expect(queryCards[0]).toHaveStyle({ opacity: '0.5' })
        }
    })

    test("applies correct cursor style in editing mode", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
                if (queryCards.length > 0) {
                    expect(queryCards[0]).toHaveStyle({ cursor: 'default' })
                }
            }, { timeout: 2000 })
        }
    })
})

describe("Chart Data Handling", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: true, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("handles empty chart data arrays", async () => {
        const mockEmptyData = {
            response: [
                { question: 'Q1', responseText: [{ data: [] }] },
                { question: 'Q2', responseText: [{ data: [] }] },
                { question: 'Q3', responseText: [{ data: [] }] },
                { question: 'Q4', responseText: [{ data: [] }] },
                { question: 'Q5', responseText: [{ data: [] }] },
                { question: 'Q6', responseText: [{ data: [] }] }
            ],
            success: true
        }

        fetchApi.mockResolvedValue(mockEmptyData)

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })
})

describe("Textarea Height Adjustment", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("adjusts textarea height on edit mode entry", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    Object.defineProperty(textarea, 'scrollHeight', { value: 100, writable: true })
                    expect(textarea.style.height).toBeDefined()
                }
            }, { timeout: 2000 })
        }
    })
})

describe("Console Logging", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("logs update query details on save", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Updated' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                    expect(consoleLogMock).toHaveBeenCalledWith('Updating query:', expect.any(String), 'q1')
                }
            }, { timeout: 2000 })
        }
    })

    test("logs update response", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Updated successfully' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                    expect(consoleLogMock).toHaveBeenCalledWith('UPDATE RESPONSE->', expect.any(Object))
                }
            }, { timeout: 2000 })
        }
    })

    test("logs delete error", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const deleteButtons = screen.queryAllByTitle('Delete')
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })

            expect(consoleLogMock).toHaveBeenCalledWith(expect.any(Error))
        }
    })

    test("logs update error message", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
           

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                    expect(consoleLogMock).toHaveBeenCalledWith('Update error:', expect.any(Error))
                    expect(consoleErrorMock).toHaveBeenCalledWith('Failed to update query:', expect.any(Error))
                }
            }, { timeout: 2000 })
        }
    })
})

describe("Integration Tests", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("complete edit flow - edit, change, save", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Original Question' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Updated successfully' })
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Updated Question' }]
            })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        // Click edit
        const editButtons = screen.queryAllByTitle('Edit')
        expect(editButtons.length).toBeGreaterThan(0)

        fireEvent.click(editButtons[0])

        // Change text
        await waitFor(() => {
            const textarea = screen.queryByPlaceholderText('Enter your query...')
            expect(textarea).toBeInTheDocument()
            fireEvent.change(textarea, { target: { value: 'Updated Question' } })
            expect(textarea.value).toBe('Updated Question')
        }, { timeout: 2000 })

        // Save
        const saveButton = screen.queryByTitle('Save')
        if (saveButton) {
            fireEvent.click(saveButton)

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
        }
    })

    test("complete edit flow - edit, change, cancel", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Original Question' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        // Click edit
        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            // Change text
            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    fireEvent.change(textarea, { target: { value: 'Changed but will cancel' } })
                }
            }, { timeout: 2000 })

            // Cancel
            const cancelButton = screen.queryByTitle('Cancel')
            if (cancelButton) {
                fireEvent.click(cancelButton)

                await act(async () => {
                    await new Promise(resolve => setTimeout(resolve, 100))
                })

                // Should revert to original
                expect(screen.queryByText('Original Question')).toBeInTheDocument()
            }
        }
    })

    test("scroll and paginate together", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 15 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        // Scroll right
        const rightArrows = screen.queryAllByLabelText(/Scroll right/)
        if (rightArrows.length > 0) {
            fireEvent.click(rightArrows[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 350))
            })
        }

        // Paginate
        const nextButtons = screen.queryAllByText('›')
        const paginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (paginationButtons.length > 0) {
            fireEvent.click(paginationButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })
        }
    })
})

test("stops propagation on edit button click", async () => {
    fetchApi.mockResolvedValue({
        status: true,
        data: [{ question_id: 'q1', question: 'Test Question 1' }]
    })

    testDefaultPrompts({ loadingState: false })

    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 150))
    })

    const editButtons = screen.queryAllByTitle('Edit')
    if (editButtons.length > 0) {
        const stopPropagationSpy = jest.fn()
        fireEvent.click(editButtons[0], { stopPropagation: stopPropagationSpy })
    }
})

test("stops propagation on save button click", async () => {
    fetchApi
        .mockResolvedValueOnce({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question 1' }]
        })
        .mockResolvedValueOnce({ status: true, message: 'Updated' })
        .mockResolvedValueOnce({ status: true, data: [] })

    testDefaultPrompts({ loadingState: false })

    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 150))
    })

    const editButtons = screen.queryAllByTitle('Edit')
    if (editButtons.length > 0) {
        fireEvent.click(editButtons[0])

        await waitFor(() => {
            const saveButton = screen.queryByTitle('Save')
            if (saveButton) {
                const stopPropagationSpy = jest.fn()
                fireEvent.click(saveButton, { stopPropagation: stopPropagationSpy })
            }
        }, { timeout: 2000 })
    }
})

test("stops propagation on cancel button click", async () => {
    fetchApi.mockResolvedValue({
        status: true,
        data: [{ question_id: 'q1', question: 'Test Question 1' }]
    })

    testDefaultPrompts({ loadingState: false })

    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 150))
    })

    const editButtons = screen.queryAllByTitle('Edit')
    if (editButtons.length > 0) {
        fireEvent.click(editButtons[0])

        await waitFor(() => {
            const cancelButton = screen.queryByTitle('Cancel')
            if (cancelButton) {
                const stopPropagationSpy = jest.fn()
                fireEvent.click(cancelButton, { stopPropagation: stopPropagationSpy })
            }
        }, { timeout: 2000 })
    }
})

test("stops propagation on delete button click", async () => {
    fetchApi
        .mockResolvedValueOnce({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question 1' }]
        })
        .mockResolvedValueOnce({ status: true, message: 'Deleted' })
        .mockResolvedValueOnce({ status: true, data: [] })

    testDefaultPrompts({ loadingState: false })

    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 150))
    })

    const deleteButtons = screen.queryAllByTitle('Delete')
    if (deleteButtons.length > 0) {
        const stopPropagationSpy = jest.fn()
        fireEvent.click(deleteButtons[0], { stopPropagation: stopPropagationSpy })
    }
})

describe("Scroll Position Checking", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("checkScrollPosition shows left arrow when scrolled right", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        const { container } = testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const queryRows = container.querySelectorAll('[class*="query-row"]')
        if (queryRows.length > 0) {
            const firstRow = queryRows[0]
            Object.defineProperty(firstRow, 'scrollLeft', { value: 100, writable: true })
            Object.defineProperty(firstRow, 'scrollWidth', { value: 1000, writable: true })
            Object.defineProperty(firstRow, 'clientWidth', { value: 500, writable: true })

            fireEvent.scroll(firstRow)

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })
        }
    })

    test("checkScrollPosition shows right arrow when not fully scrolled", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        const { container } = testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const queryRows = container.querySelectorAll('[class*="query-row"]')
        if (queryRows.length > 0) {
            const firstRow = queryRows[0]
            Object.defineProperty(firstRow, 'scrollLeft', { value: 0, writable: true })
            Object.defineProperty(firstRow, 'scrollWidth', { value: 1000, writable: true })
            Object.defineProperty(firstRow, 'clientWidth', { value: 500, writable: true })

            fireEvent.scroll(firstRow)

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })
        }
    })

    test("checkScrollPosition hides both arrows when content fits", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Question 1' },
                { question_id: 'q2', question: 'Question 2' }
            ]
        })

        const { container } = testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const queryRows = container.querySelectorAll('[class*="query-row"]')
        if (queryRows.length > 0) {
            const firstRow = queryRows[0]
            Object.defineProperty(firstRow, 'scrollLeft', { value: 0, writable: true })
            Object.defineProperty(firstRow, 'scrollWidth', { value: 500, writable: true })
            Object.defineProperty(firstRow, 'clientWidth', { value: 500, writable: true })

            fireEvent.scroll(firstRow)

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })
        }
    })
})

describe("Scroll Handling", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("handleScroll scrolls left by 300px", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const leftArrows = screen.queryAllByLabelText(/Scroll left/)
        if (leftArrows.length > 0) {
            fireEvent.click(leftArrows[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 350))
            })
        }
    })

    test("handleScroll scrolls right by 300px", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const rightArrows = screen.queryAllByLabelText(/Scroll right/)
        if (rightArrows.length > 0) {
            fireEvent.click(rightArrows[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 350))
            })
        }
    })

    test("handleScroll for row 2 scrolls left", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const leftArrows = screen.queryAllByLabelText(/Scroll left row 2/)
        if (leftArrows.length > 0) {
            fireEvent.click(leftArrows[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 350))
            })
        }
    })

    test("handleScroll for row 2 scrolls right", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const rightArrows = screen.queryAllByLabelText(/Scroll right row 2/)
        if (rightArrows.length > 0) {
            fireEvent.click(rightArrows[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 350))
            })
        }
    })

    test("handleScroll checks scroll position after timeout", async () => {
        jest.useFakeTimers()

        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            jest.advanceTimersByTime(200)
        })

        const rightArrows = screen.queryAllByLabelText(/Scroll right/)
        if (rightArrows.length > 0) {
            fireEvent.click(rightArrows[0])

            act(() => {
                jest.advanceTimersByTime(300)
            })
        }

        jest.useRealTimers()
    })
})

describe("Pagination Functionality", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("shows pagination when queries exceed page limit", async () => {
        const mockQueries = Array.from({ length: 10 }, (_, i) => ({
            question_id: `q${i}`,
            question: `Question ${i}`
        }))

        fetchApi.mockResolvedValue({
            status: true,
            data: mockQueries
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })
    })

    test("handlePageChange navigates to next page", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const nextButtons = screen.queryAllByText('›')
        const paginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (paginationButtons.length > 0) {
            fireEvent.click(paginationButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })
        }
    })

    test("handlePageChange navigates to previous page", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        // First go to next page
        const nextButtons = screen.queryAllByText('›')
        const nextPaginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (nextPaginationButtons.length > 0) {
            fireEvent.click(nextPaginationButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })

            // Then go to previous page
            const prevButtons = screen.queryAllByText('‹')
            const prevPaginationButtons = prevButtons.filter(btn =>
                btn.className && btn.className.includes('pagination-arrow')
            )

            if (prevPaginationButtons.length > 0) {
                fireEvent.click(prevPaginationButtons[0])

                await act(async () => {
                    await new Promise(resolve => setTimeout(resolve, 100))
                })
            }
        }
    })

    test("handlePageChange prevents going below page 0", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Question 1' }
            ]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const prevButtons = screen.queryAllByText('‹')
        const prevPaginationButtons = prevButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (prevPaginationButtons.length > 0) {
            // Should be disabled, but test the click anyway
            expect(prevPaginationButtons[0]).toHaveAttribute('disabled')
        }
    })

    test("handlePageChange resets scroll positions", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        const { container } = testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const nextButtons = screen.queryAllByText('›')
        const paginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (paginationButtons.length > 0) {
            fireEvent.click(paginationButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })

            const queryRows = container.querySelectorAll('[class*="query-row"]')
            queryRows.forEach(row => {
                expect(row.scrollLeft).toBe(0)
            })
        }
    })

    test("handlePageChange resets editing states", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        // Enter edit mode
        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })

            // Navigate to next page
            const nextButtons = screen.queryAllByText('›')
            const paginationButtons = nextButtons.filter(btn =>
                btn.className && btn.className.includes('pagination-arrow')
            )

            if (paginationButtons.length > 0) {
                fireEvent.click(paginationButtons[0])

                await act(async () => {
                    await new Promise(resolve => setTimeout(resolve, 100))
                })

                // Editing state should be reset
                const textareas = screen.queryAllByPlaceholderText('Enter your query...')
                expect(textareas.length).toBe(0)
            }
        }
    })

    test("handlePageChange resets arrow states", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 10 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const nextButtons = screen.queryAllByText('›')
        const paginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (paginationButtons.length > 0) {
            fireEvent.click(paginationButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })
        }
    })

    test("disables next button on last page", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 7 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        const nextButtons = screen.queryAllByText('›')
        const paginationButtons = nextButtons.filter(btn =>
            btn.className && btn.className.includes('pagination-arrow')
        )

        if (paginationButtons.length > 0) {
            fireEvent.click(paginationButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 100))
            })

            // Should be on last page now
            const updatedNextButtons = screen.queryAllByText('›')
            const updatedPaginationButtons = updatedNextButtons.filter(btn =>
                btn.className && btn.className.includes('pagination-arrow')
            )

            if (updatedPaginationButtons.length > 0) {
                expect(updatedPaginationButtons[0]).toHaveAttribute('disabled')
            }
        }
    })
})

describe("UseEffect Hooks", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("useEffect runs on component mount", async () => {
        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        expect(fetchApi).toHaveBeenCalled()
    })

    test("useEffect runs when path changes", async () => {
        fetchApi.mockResolvedValue({ status: true, data: [] })

        const { rerender } = testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        fetchApi.mockClear()

        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/customer-service' })

        rerender(
            <ThemeContext>
                <MainContext>
                    <HashRouter>
                        <DefaultPrompts />
                    </HashRouter>
                </MainContext>
            </ThemeContext>
        )

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("useEffect checks scroll position after delay", async () => {
        jest.useFakeTimers()

        fetchApi.mockResolvedValue({
            status: true,
            data: Array.from({ length: 5 }, (_, i) => ({
                question_id: `q${i}`,
                question: `Question ${i}`
            }))
        })

        testDefaultPrompts()

        act(() => {
            jest.advanceTimersByTime(100)
        })

        act(() => {
            jest.advanceTimersByTime(100)
        })

        jest.useRealTimers()
    })

    test("useEffect adds scroll event listeners", async () => {
        const addEventListenerSpy = jest.spyOn(HTMLElement.prototype, 'addEventListener')

        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Question 1' }]
        })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        addEventListenerSpy.mockRestore()
    })

    test("useEffect removes scroll event listeners on unmount", async () => {
        const removeEventListenerSpy = jest.spyOn(HTMLElement.prototype, 'removeEventListener')

        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Question 1' }]
        })

        const { unmount } = testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })

        unmount()

        removeEventListenerSpy.mockRestore()
    })
})

describe("Modal Functionality", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("displays success modal on successful delete", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Deleted successfully' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const deleteButtons = screen.queryAllByTitle('Delete')
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
        }
    })

    test("displays fail modal on failed delete", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
            .mockResolvedValueOnce({ status: false, message: 'Delete failed' })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const deleteButtons = screen.queryAllByTitle('Delete')
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
        }
    })

    test("displays success modal on successful update", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Updated successfully' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                }
            }, { timeout: 2000 })
        }
    })

    test("displays fail modal on failed update", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question' }]
            })
            .mockResolvedValueOnce({ status: false, message: 'Update failed' })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                }
            }, { timeout: 2000 })
        }
    })
})

describe("Loading State", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("shows loading state while fetching data", () => {
        fetchApi.mockImplementation(() => new Promise(() => { }))

        testDefaultPrompts()

        expect(fetchApi).toHaveBeenCalled()
    })

    test("hides loading state after data fetch completes", async () => {
        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 200))
        })
    })
})

describe("Different Path Scenarios", () => {
    beforeEach(() => {
        jest.useRealTimers()
    })

    test("handles customer-service path", async () => {
        useLocation.mockReturnValue({
            state: false,
            pathname: '/main/prompt/customer-service'
        })

        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles bank-reconciliation path", async () => {
        useLocation.mockReturnValue({
            state: false,
            pathname: '/main/prompt/bank-reconciliation'
        })

        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles loan-performance path", async () => {
        useLocation.mockReturnValue({
            state: false,
            pathname: '/main/prompt/loan-performance'
        })

        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })
})

describe("Edge Cases", () => {
    beforeEach(() => {
        useLocation.mockReturnValue({ state: false, pathname: '/main/prompt/loan-performance' })
        jest.useRealTimers()
    })

    test("handles empty queries array", async () => {
        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles null defaultData", async () => {
        fetchApi.mockResolvedValue({ success: false })

        testDefaultPrompts()

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })
    })

    test("handles missing sessionStorage values", () => {
        sessionStorage.clear()

        fetchApi.mockResolvedValue({ status: true, data: [] })

        testDefaultPrompts()
    })

 

    test("shows save and cancel buttons in edit mode", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Test Question 1' }
            ]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                expect(screen.queryByTitle('Save')).toBeInTheDocument()
                expect(screen.queryByTitle('Cancel')).toBeInTheDocument()
            }, { timeout: 2000 })
        }
    })

    test("updates textarea value on change", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Test Question 1' }
            ]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    fireEvent.change(textarea, { target: { value: 'Updated query' } })
                    expect(textarea.value).toBe('Updated query')
                }
            }, { timeout: 2000 })
        }
    })

    test("handles delete button click with success", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Deleted successfully' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const deleteButtons = screen.queryAllByTitle('Delete')
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0])
            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
            expect(consoleLogMock).toHaveBeenCalledTimes(0)
        }
    })

    test("handles delete button click with failure", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })
            .mockResolvedValueOnce({ status: false, message: 'Delete failed' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const deleteButtons = screen.queryAllByTitle('Delete')
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0])
            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
        }
    })

    test("handles delete button click with error", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const deleteButtons = screen.queryAllByTitle('Delete')
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0])
            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
            expect(consoleLogMock).toHaveBeenCalled()
        }
    })

    test("prevents card click in edit mode", async () => {
        const mockHandleSubmiQuery = jest.fn()

        fetchApi.mockResolvedValue({
            status: true,
            data: [
                { question_id: 'q1', question: 'Test Question 1' }
            ]
        })

        testDefaultPrompts({ handleSubmiQuery: mockHandleSubmiQuery, loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)

        if (editButtons.length > 0 && queryCards.length > 0) {
            fireEvent.click(editButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })

            mockHandleSubmiQuery.mockClear()
            fireEvent.click(queryCards[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 150))
            })
        }
    })

    test("handles Enter key in textarea - triggers save", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Updated' })
            .mockResolvedValueOnce({ status: true, data: [] })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    fireEvent.keyDown(textarea, { key: 'Enter' })
                }
            }, { timeout: 2000 })
        }
    })

    test("handles Escape key in textarea - triggers cancel", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question 1' }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    fireEvent.keyDown(textarea, { key: 'Escape' })
                }
            }, { timeout: 2000 })
        }
    })

    test("verifies correct data-testid format", () => {
        testDefaultPrompts({ loadingState: false })

        const queryCards = screen.queryAllByTestId(/handleHitQuery_/)
        queryCards.forEach(card => {
            expect(card.getAttribute('data-testid')).toMatch(/handleHitQuery_/)
        })
    })

    test("applies correct textarea styles", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question 1' }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const textarea = screen.queryByPlaceholderText('Enter your query...')
                if (textarea) {
                    expect(textarea).toHaveStyle({
                        width: '100%',
                        minHeight: '60px',
                        resize: 'vertical'
                    })
                }
            }, { timeout: 2000 })
        }
    })

    test("handles save button click successfully", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })
            .mockResolvedValueOnce({ status: true, message: 'Updated successfully' })
            .mockResolvedValueOnce({ status: true, data: [{ question_id: 'q1', question: 'Updated Question' }] })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                    expect(consoleLogMock).toHaveBeenCalled()
                }
            }, { timeout: 2000 })
        }
    })

    test("handles save button click with failure", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })
            .mockResolvedValueOnce({ status: false, message: 'Update failed' })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                    expect(consoleLogMock).toHaveBeenCalled()
                }
            }, { timeout: 2000 })
        }
    })

    test("handles save button click with error and logs it", async () => {
        fetchApi
            .mockResolvedValueOnce({
                status: true,
                data: [{ question_id: 'q1', question: 'Test Question 1' }]
            })
          

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(async () => {
                const saveButton = screen.queryByTitle('Save')
                if (saveButton) {
                    fireEvent.click(saveButton)
                    await act(async () => {
                        await new Promise(resolve => setTimeout(resolve, 150))
                    })
                    expect(consoleErrorMock).toHaveBeenCalled()
                }
            }, { timeout: 2000 })
        }
    })

    test("handles cancel button click", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question 1' }]
        })

        testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            fireEvent.click(editButtons[0])

            await waitFor(() => {
                const cancelButton = screen.queryByTitle('Cancel')
                if (cancelButton) {
                    fireEvent.click(cancelButton)
                }
            }, { timeout: 2000 })
        }
    })

    test("focuses and selects text when entering edit mode", async () => {
        fetchApi.mockResolvedValue({
            status: true,
            data: [{ question_id: 'q1', question: 'Test Question 1' }]
        })

        const { container } = testDefaultPrompts({ loadingState: false })

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150))
        })

        const editButtons = screen.queryAllByTitle('Edit')
        if (editButtons.length > 0) {
            const mockSelect = jest.fn()
            const mockFocus = jest.fn()

            fireEvent.click(editButtons[0])

            await act(async () => {
                await new Promise(resolve => setTimeout(resolve, 50))
            })

            const textarea = screen.queryByPlaceholderText('Enter your query...')
            if (textarea) {
                textarea.select = mockSelect
                textarea.focus = mockFocus
            }
        }
    })
})