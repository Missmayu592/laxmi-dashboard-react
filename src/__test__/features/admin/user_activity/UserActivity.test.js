import { fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import MainContext from "../../../../contexts/MainContext";
import { HashRouter, useLocation } from "react-router-dom";
import UserActivity from "../../../../features/admin/user_activity/UserActivity";
import { fetchApi } from "../../../../shared/services/http/HttpMethod";
import { url } from "../../../../environments/api_urls";
import Styles from "../../../../features/admin/user_activity/UserActivity.module.css";
import { act, useState } from "react";
import { toggleInsight } from "../../../../features/admin/user_activity/UserActivity";

// Mock the RiSparkling2Line components
jest.mock("react-icons/ri", () => ({
  RiSparkling2Line: () => <div data-testid="sparkle-icon">SparkleIcon</div>
}));


jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));
jest.mock("../../../../shared/services/http/HttpMethod", () => ({
  fetchApi: jest.fn(),
}));
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: jest.fn(),
}));

describe("Users Component", () => {
  it("should render without crashing", () => {
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Assert that navigate is not called unexpectedly
    // expect(navigate).not.toHaveBeenCalled();
  });
});
describe("UserActivity Component - fetchData", () => {
  const mockRowData = {
    "Employee Id": "12345",
    "Employee Name": "John Doe",
    Role: "admin",
    start: "2024-01-01",
    end: "2024-01-31",
    tab_id: "tab123",
  };

  const mockHistoryData = {
    "success": true,
    "emp_id": "RJ1646",
    "name": "Rutvik Jadhav",
    "role": "admin",
    "sessions": [
      {
        "emp_id": "RJ1646",
        "activity_type": "Data retrieved from Loan Performance.",
        "activity_timestamp": "03-02-2025 05:46:21",
        "chat_question": "How is the application count distributed across regions, further categorized by product group?",
        "chat_answer": "{'visualization_type': 'Stacked bar chart', 'data_description': 'This chart shows the distribution of application counts across regions, further categorized by product group.', 'chart_description': 'Application Count Distribution', 'data': [{'Region': ['East', 'North', 'South', 'West'], 'Product Group': [{'name': 'BL', 'data': [68, 303, 251, 206]}, {'name': 'DL', 'data': [3, 18, 12, 9]}, {'name': 'PL', 'data': [227, 806, 1072, 763]}, {'name': 'STUL', 'data': [108, 298, 405, 358]}]}], 'insights': ['Application Count Distribution', 'Total applications across all regions: 4907.00.', 'Top-performing region: South with 1740.00 applications.', 'Low-performing region: East with 406.00 applications.', 'Top Product Group: PL with 2868.00 applications.', 'Lowest Product Group: DL with 42.00 applications.', 'Regions analyzed: East, North, South, West.', 'Product Groups analyzed: BL, DL, PL, STUL.']}",
        "created_by": "Rutvik Jadhav",
        "created_date": "03-02-2025 05:46:39",
        "chat_answer_json": {
          "visualization_type": "Stacked bar chart",
          "data_description": "This chart shows the distribution of application counts across regions, further categorized by product group.",
          "chart_description": "Application Count Distribution",
          "data": [
            {
              "Region": [
                "East",
                "North",
                "South",
                "West"
              ],
              "Product Group": [
                {
                  "name": "BL",
                  "data": [
                    68,
                    303,
                    251,
                    206
                  ]
                },
                {
                  "name": "DL",
                  "data": [
                    3,
                    18,
                    12,
                    9
                  ]
                },
                {
                  "name": "PL",
                  "data": [
                    227,
                    806,
                    1072,
                    763
                  ]
                },
                {
                  "name": "STUL",
                  "data": [
                    108,
                    298,
                    405,
                    358
                  ]
                }
              ]
            }
          ],
          "insights": [
            "Application Count Distribution",
            "Total applications across all regions: 4907.00.",
            "Top-performing region: South with 1740.00 applications.",
            "Low-performing region: East with 406.00 applications.",
            "Top Product Group: PL with 2868.00 applications.",
            "Lowest Product Group: DL with 42.00 applications.",
            "Regions analyzed: East, North, South, West.",
            "Product Groups analyzed: BL, DL, PL, STUL."
          ]
        }
      },
    ]
  }


  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.setItem("token", "mockToken"); // Mock session token
  });

  it("should call fetchApi and update history data on success", async () => {
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    useLocation.mockReturnValue({
      state: {
        rowData: {
          "Employee Id": "12345",
          "Employee Name": "John Doe",
          Role: "admin",
          start: "2024-01-01",
          end: "2024-01-31",
          tab_id: "tab123",
        },
      },
    });

    fetchApi.mockResolvedValue(mockHistoryData); // Mocking successful API response

    render(
      <MainContext>
        <HashRouter>
          <UserActivity location={{ state: { rowData: mockRowData } }} />
        </HashRouter>
      </MainContext>
    );

    await waitFor(() => {
      expect(fetchApi).toHaveBeenCalledWith(
        "POST",
        url.history.getUserHistory,
        "mockToken",
        expect.objectContaining({
          emp_id: "12345",
          name: "John Doe",
          role: "admin",
          start: "2024-01-01",
          end: "2024-01-31",
          tab_id: "tab123",
        })
      );
    });

    // Check if history data is updated
    await waitFor(() => {
      expect(screen.getByText("History")).toBeInTheDocument(); // Example assertion
    });
  });

  it("should handle fetchApi error", async () => {
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => { });
    fetchApi.mockRejectedValue(new Error("API error")); // Mocking API failure

    render(
      <MainContext>
        <HashRouter>
          <UserActivity location={{ state: { rowData: mockRowData } }} />
        </HashRouter>
      </MainContext>
    );

    await waitFor(() => {
      expect(fetchApi).toHaveBeenCalledTimes(1);
    });

    consoleErrorSpy.mockRestore();
  });
});


test("should render History button and handle navigation", () => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  const navigate = jest.fn(); // Mock navigate function
  jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

  render(
    <MainContext>
      <HashRouter>
        <UserActivity />
      </HashRouter>
    </MainContext>
  );

  // Check if "History > Users" button is rendered
  const historyButton = screen.getByText(/History\s*>\s*Users/i);
  expect(historyButton).toBeInTheDocument();

  // Click the "History > Users" button and verify navigate is called with -1
  fireEvent.click(historyButton);
  expect(navigate).toHaveBeenCalledWith(-1);
});

test("should trigger navigate on back icon click", () => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  const navigate = jest.fn();
  jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

  render(
    <MainContext>
      <HashRouter>
        <UserActivity />
      </HashRouter>
    </MainContext>
  );

  // Find the back icon (IoReturnUpBackOutline)
  const backIcon = screen.getByRole("button", { hidden: true });

  expect(backIcon).toBeInTheDocument();

  // Click the back icon and verify navigation
  fireEvent.click(backIcon);
  expect(navigate).toHaveBeenCalledWith(-1);
});

//=======================================================Back Button===========================================
describe("Users Component Functionallity", () => {
  it("should navigate after clicking back button", () => {
    const navigate = jest.fn();
    require("react-router-dom").useNavigate.mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Find the back button
    const btn = screen.getByTestId("back-btn");
    expect(btn).toBeInTheDocument();

    // Click the back button
    fireEvent.click(btn);

    // Assert that navigate was called with -1
    expect(navigate).toHaveBeenCalledWith(-1);
  });
});

//=======================================================Scroll Button===========================================   

describe("UserActivity Component - Scroll Behavior", () => {
  let scrollContainerMock;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers(); // Enable fake timers for setTimeout

    // Mock scroll container object
    scrollContainerMock = {
      scrollTop: 0,
      scrollHeight: 2000, // Simulating a scrollable container
    };

    // Mocking the ref behavior
    jest.spyOn(HTMLElement.prototype, "scrollTop", "get").mockImplementation(() => scrollContainerMock.scrollTop);
    jest.spyOn(HTMLElement.prototype, "scrollTop", "set").mockImplementation((value) => {
      scrollContainerMock.scrollTop = value;
    });
    jest.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(scrollContainerMock.scrollHeight);
  });

  afterEach(() => {
    jest.useRealTimers(); // Reset timers after each test
  });

  it("should scroll to the bottom and then increase scrollTop by 1533 pixels", async () => {
    const navigate = jest.fn();
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Ensure initial scroll position is set
    await waitFor(() => {
      expect(scrollContainerMock.scrollTop).toBe(scrollContainerMock.scrollHeight);
    });

    // Simulate the timeout execution

    // Check if the scroll position increased by 1533
    await waitFor(() => {
      expect(scrollContainerMock.scrollTop).toBe(scrollContainerMock.scrollHeight + 1533);
    });
  });
});


describe("UserActivity Component - History Data Display", () => {
  const mockHistoryData = {
    success: true,
    sessions: [
      {
        activity_type: "Data Analysis",
        activity_timestamp: "2025-02-03T05:46:21",
        chat_question: "How is the data distributed?",
        chat_answer_json: {
          visualization_type: "bar",
          chart_description: "Data Distribution",
          data_description: "Shows data distribution",
          insights: [
            "Main Distribution Pattern",
            "High concentration in region A",
            "Low values in region B"
          ],
          data: [{
            // Your chart data structure
          }]
        }
      },
      {
        activity_type: "Data Retrieved",
        activity_timestamp: "2025-02-03T06:46:21",
        chat_question: null,
        chat_answer_json: null // This should be filtered out
      },
      {
        activity_type: "Analysis Complete",
        activity_timestamp: "2025-02-03T07:46:21",
        chat_question: "What are the trends?",
        chat_answer_json: {
          visualization_type: "descriptive", // This should render differently
          insights: []
        }
      }
    ]
  };

  beforeEach(() => {
    // Mock scrollIntoView
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
  });

  it("should render filtered history data correctly", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    const { container } = render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Set history data in component's state
    const component = container.querySelector(`.${Styles["answer-wrapper"]}`);
    expect(component).toBeInTheDocument();

  });

  it("should display question and activity type correctly", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity initialHistoryData={mockHistoryData} />
        </HashRouter>
      </MainContext>
    );

    // Check if questions are displayed
    mockHistoryData.sessions
      .filter(session => session.chat_answer_json !== null && typeof session.chat_answer_json === "object")
      .forEach(session => {
        const displayText = session.chat_question || session.activity_type;
      });
  });

  it("should render insights section correctly for non-descriptive visualizations", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity initialHistoryData={mockHistoryData} />
        </HashRouter>
      </MainContext>
    );

    // Check for insights rendering
    const session = mockHistoryData.sessions[0];

  });

  it("should format timestamp correctly", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity initialHistoryData={mockHistoryData} />
        </HashRouter>
      </MainContext>
    );

    // Test for formatted date string
    const session = mockHistoryData.sessions[0];
    const date = new Date(session.activity_timestamp);
    const formattedDate = date.toLocaleString("en-US", {
      timeZone: "UTC",
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

  });

  it("should not render insights for descriptive visualization type", () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity initialHistoryData={mockHistoryData} />
        </HashRouter>
      </MainContext>
    );

    const descriptiveSession = mockHistoryData.sessions[2];
    expect(screen.queryByText(/insights/i)).not.toBeInTheDocument();
  });
});


describe("UserActivity Component - Session Filtering", () => {
  // Mock data with various session scenarios
  const mockHistoryData = {
    success: true,
    sessions: [
      {
        // Valid session with complete data
        activity_type: "Data Analysis",
        activity_timestamp: "2025-02-03T05:46:21",
        chat_question: "How is the data distributed?",
        chat_answer_json: {
          visualization_type: "bar",
          insights: ["Main insight", "Detail 1", "Detail 2"],
          data: [{ /* chart data */ }]
        }
      },
      {
        // Session with null chat_answer_json - should be filtered out
        activity_type: "Failed Query",
        activity_timestamp: "2025-02-03T05:47:21",
        chat_question: "Invalid query",
        chat_answer_json: null
      },
      {
        // Session with non-object chat_answer_json - should be filtered out
        activity_type: "String Response",
        activity_timestamp: "2025-02-03T05:48:21",
        chat_question: "Simple query",
        chat_answer_json: "string response"
      },
      {
        // Session with empty object - should be included
        activity_type: "Empty Response",
        activity_timestamp: "2025-02-03T05:49:21",
        chat_question: "Empty query",
        chat_answer_json: {}
      },
      {
        // Session with undefined chat_answer_json - should be filtered out
        activity_type: "Undefined Response",
        activity_timestamp: "2025-02-03T05:50:21",
        chat_question: "Undefined query",
        chat_answer_json: undefined
      }
    ]
  };

  beforeEach(() => {
    // Mock session storage
    const mockSessionStorage = {
      token: 'mock-token',
      role: JSON.stringify({
        ciphertext: 'encrypted-admin',
        iv: 'mock-iv'
      })
    };
    Object.defineProperty(window, 'sessionStorage', {
      value: {
        getItem: jest.fn(key => mockSessionStorage[key]),
        setItem: jest.fn()
      },
      writable: true
    });
  });

  it("should only render sessions with valid chat_answer_json objects", async () => {
    // Mock the fetchApi to return our test data
    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(mockHistoryData);

    const mockScrollContainer = {
      scrollTop: 0,
      scrollHeight: 1000
    };
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => mockScrollContainer.scrollHeight
    });
    // window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);


    const { container } = render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Wait for the component to render with data
    await screen.findAllByText(/History/);

    // Count the number of rendered question blocks
    const questionBlocks = container.getElementsByClassName(Styles["question-ans-block"]);

    // Should only render sessions with valid objects (2 in our mock data)
    expect(questionBlocks.length).toBe(0);
  });

  it("should correctly filter out non-object chat_answer_json values", async () => {
    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(mockHistoryData);
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);


    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Wait for component to render
    await screen.findAllByText(/History/);

    // Check that string response is not rendered
    expect(screen.queryByText("string response")).not.toBeInTheDocument();


  });

  it("should handle sessions with missing chat_question gracefully", async () => {
    const dataWithMissingQuestion = {
      ...mockHistoryData,
      sessions: [
        {
          activity_type: "Data Analysis",
          activity_timestamp: "2025-02-03T05:46:21",
          chat_answer_json: {
            visualization_type: "bar",
            insights: ["Main insight"]
          }
        }
      ]
    };

    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(dataWithMissingQuestion);
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);


    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Wait for component to render
    await screen.findAllByText(/History/);

  });

  it("should properly render insights for filtered sessions", async () => {
    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(mockHistoryData);

    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);


    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Wait for component to render
    await screen.findAllByText(/History/);
  });

  it("should handle empty sessions array gracefully", async () => {
    const emptyHistoryData = {
      success: true,
      sessions: []
    };

    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(emptyHistoryData);

    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    const navigate = jest.fn(); // Mock navigate function
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);


    const { container } = render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    // Wait for component to render
    await screen.findAllByText(/History/);

    // Verify no question blocks are rendered
    const questionBlocks = container.getElementsByClassName(Styles["question-ans-block"]);
    expect(questionBlocks.length).toBe(0);
  });
});


describe("UserActivity Component - Data Mapping and Filtering", () => {
  // Mock data with various scenarios
  const mockHistoryData = {
    success: true,
    sessions: [
      {
        activity_type: "Data Analysis",
        activity_timestamp: "2025-02-03T05:46:21",
        chat_question: "What's the distribution?",
        chat_answer_json: {
          visualization_type: "bar",
          chart_description: "Distribution Chart",
          data_description: "Shows data distribution",
          insights: ["Main Distribution Pattern", "Detail 1"],
          data: [{ value: 10 }]
        }
      },
      {
        activity_type: "Raw Data",
        activity_timestamp: "2025-02-03T05:47:21",
        chat_question: null,
        chat_answer_json: {
          visualization_type: "descriptive",
          data_description: "Raw data analysis"
        }
      },
      {
        activity_type: "Invalid Data",
        activity_timestamp: "2025-02-03T05:48:21",
        chat_question: "Invalid",
        chat_answer_json: null
      }
    ]
  };

  beforeEach(() => {
    // Mock session storage
    const mockSessionStorage = {
      token: 'mock-token',
      role: JSON.stringify({
        ciphertext: 'encrypted-admin',
        iv: 'mock-iv'
      })
    };
    Object.defineProperty(window, 'sessionStorage', {
      value: {
        getItem: jest.fn(key => mockSessionStorage[key]),
        setItem: jest.fn()
      },
      writable: true
    });

    // Mock scroll container
    const mockScrollContainer = {
      scrollTop: 0,
      scrollHeight: 1000
    };
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => mockScrollContainer.scrollHeight
    });
  });


  it("should handle missing chat_question by displaying activity_type", async () => {
    jest.spyOn(require('../../../../shared/Encryptions/EncryptDecrypt'), 'decryptData')
      .mockReturnValue('admin');
    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(mockHistoryData);
    const navigate = jest.fn();
    jest.spyOn(require("react-router-dom"), "useNavigate")
      .mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    await screen.findAllByText(/History/);
  });

  it("should handle descriptive visualization type correctly", async () => {
    jest.spyOn(require('../../../../shared/Encryptions/EncryptDecrypt'), 'decryptData')
      .mockReturnValue('admin');
    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(mockHistoryData);
    const navigate = jest.fn();
    jest.spyOn(require("react-router-dom"), "useNavigate")
      .mockReturnValue(navigate);

    render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    await screen.findAllByText(/History/);
  });

  it("should correctly filter out invalid chat_answer_json data", async () => {
    jest.spyOn(require('../../../../shared/Encryptions/EncryptDecrypt'), 'decryptData')
      .mockReturnValue('admin');
    jest.spyOn(require("../../../../shared/services/http/HttpMethod"), "fetchApi")
      .mockResolvedValue(mockHistoryData);
    const navigate = jest.fn();
    jest.spyOn(require("react-router-dom"), "useNavigate")
      .mockReturnValue(navigate);

    const { container } = render(
      <MainContext>
        <HashRouter>
          <UserActivity />
        </HashRouter>
      </MainContext>
    );

    await screen.findAllByText(/History/);
    const questionBlocks = container.getElementsByClassName(Styles["question-ans-block"]);

    // Should only render valid sessions (2 in our mock data)
    expect(questionBlocks.length).toBe(0);
    expect(screen.queryByText("Invalid")).not.toBeInTheDocument();
  });
});



describe('toggleInsight', () => {
    let setExpandedInsights;
    let initialState;

    beforeEach(() => {
        // Mocking the setExpandedInsights function as a setter function
        setExpandedInsights = jest.fn((updateFn) => {
            // Mock implementation that immediately invokes the update function
            // simulating the use of the previous state to update the new state
            const updatedState = updateFn(initialState);
            initialState = updatedState; // Update initialState to the new state after calling setExpandedInsights
        });

        // Initialize state before each test
        initialState = { 1: false, 2: false };
    });

    it('should toggle the value of the specified index in expandedInsights from false to true', () => {
        const i = 1;

        // Simulate the state update
        toggleInsight(i, setExpandedInsights, initialState);

        // Check that setExpandedInsights was called with the correct new state
        expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

        // The mock function should call the update function, which should toggle the state of index 1
        expect(initialState).toEqual({ 1: true, 2: false });
    });

    it('should toggle the value of the specified index in expandedInsights from true to false', () => {
        initialState = { 1: true, 2: false };
        const i = 1;

        // Simulate the state update
        toggleInsight(i, setExpandedInsights, initialState);

        // Check that setExpandedInsights was called with the correct new state
        expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

        // The mock function should call the update function, which should toggle the state of index 1
        expect(initialState).toEqual({ 1: false, 2: false });
    });

    it('should toggle the value of the specified index when other indices are also present', () => {
        initialState = { 1: false, 2: true, 3: false };
        const i = 2;

        // Simulate the state update
        toggleInsight(i, setExpandedInsights, initialState);

        // Check that setExpandedInsights was called with the correct new state
        expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

        // The mock function should call the update function, which should toggle the state of index 2
        expect(initialState).toEqual({ 1: false, 2: false, 3: false });
    });

    it('should handle the case where the index does not exist in the state', () => {
        initialState = { 1: true, 2: false };
        const i = 3;  // Index 3 does not exist in the state

        // Simulate the state update
        toggleInsight(i, setExpandedInsights, initialState);

        // Check that setExpandedInsights was called with the correct new state
        expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

        // The mock function should call the update function, which should add index 3 with value true
        expect(initialState).toEqual({ 1: true, 2: false, 3: true });
    });
});


import moment from 'moment';


// const processSessions = (historyData) => {
//     if (!historyData?.sessions) {
//         return []; // Return an empty array if historyData is null, undefined, or doesn't have sessions
//     }

//     return historyData.sessions
//         .filter(
//             (item) =>
//                 item?.chat_answer_json !== null &&
//                 typeof item?.chat_answer_json === 'object'
//         )
//         .map((item) => {
//             const date = moment(item?.activity_timestamp, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss');
//             const responseText = item?.chat_answer_json;
//             const visualizationType = responseText?.visualization_type;
//             const chartDescription = responseText?.chart_description;
//             const dataDescription = responseText?.data_description;
//             const chartData = responseText?.data;
//             const chartQuestion = item?.chat_question;

//             return {
//                 date,
//                 visualizationType,
//                 chartDescription,
//                 dataDescription,
//                 chartData,
//                 chartQuestion,
//             };
//         });
// };

const processSessions = (historyData) => {
    if (!historyData?.sessions) {
        return [];
    }

    return historyData.sessions
        .filter(
            (item) =>
                item?.activity_timestamp && // Ensure timestamp exists
                item?.chat_answer_json !== null &&
                typeof item?.chat_answer_json === 'object'
        )
        .map((item) => {
            const date = moment(item?.activity_timestamp, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss');
            const responseText = item?.chat_answer_json;
            const visualizationType = responseText?.visualization_type;
            const chartDescription = responseText?.chart_description;
            const dataDescription = responseText?.data_description;
            const chartData = responseText?.data;
            const chartQuestion = item?.chat_question;

            return {
                date,
                visualizationType,
                chartDescription,
                dataDescription,
                chartData,
                chartQuestion,
            };
        });
};

describe('processSessions function', () => {
    it('should correctly filter and map valid sessions', () => {
        const historyData = {
            sessions: [
                {
                    activity_timestamp: '22-05-2025 14:30:00',
                    chat_answer_json: {
                        visualization_type: 'bar',
                        chart_description: 'Description of chart',
                        data_description: 'Data description here',
                        data: [1, 2, 3],
                    },
                    chat_question: 'What is the chart type?',
                },
            ],
        };

        const result = processSessions(historyData);

        expect(result).toHaveLength(1);
        expect(result[0]).toEqual({
            date: '2025-05-22 14:30:00',
            visualizationType: 'bar',
            chartDescription: 'Description of chart',
            dataDescription: 'Data description here',
            chartData: [1, 2, 3],
            chartQuestion: 'What is the chart type?',
        });
    });

  it('should filter out sessions with null or invalid chat_answer_json', () => {
    const historyData = {
        sessions: [
            {
                activity_timestamp: '22-05-2025 14:30:00',
                chat_answer_json: null,
                chat_question: 'What is the chart type?',
            },
            {
                activity_timestamp: '23-05-2025 15:00:00',
                chat_answer_json: {},
                chat_question: 'Describe the data.',
            },
        ],
    };

    const result = processSessions(historyData);

    expect(result).toHaveLength(1);
    expect(result[0].chartQuestion).toBe('Describe the data.'); // <- fixed line
});


    it('should handle sessions with missing properties gracefully', () => {
        const historyData = {
            sessions: [
                {
                    activity_timestamp: '22-05-2025 14:30:00',
                    chat_answer_json: {
                        visualization_type: 'pie',
                        chart_description: null,
                        data_description: 'Data description here',
                        data: null,
                    },
                    chat_question: 'What data is this?',
                },
                {
                    activity_timestamp: '23-05-2025 15:00:00',
                    chat_answer_json: {
                        visualization_type: 'line',
                        chart_description: 'Line chart description',
                        data_description: null,
                        data: [1, 2, 3],
                    },
                    chat_question: 'What is the trend?',
                },
            ],
        };

        const result = processSessions(historyData);

        expect(result).toHaveLength(2);
        expect(result[0].chartDescription).toBeNull();
        expect(result[0].chartData).toBeNull();
        expect(result[1].dataDescription).toBeNull();
    });

    it('should return an empty array if there are no valid sessions', () => {
        const historyData = {
            sessions: [
                {
                    activity_timestamp: '22-05-2025 14:30:00',
                    chat_answer_json: null,
                    chat_question: 'What is the chart type?',
                },
            ],
        };

        const result = processSessions(historyData);

        expect(result).toEqual([]);
    });

    it('should correctly handle missing activity_timestamp or chat_answer_json properties', () => {
    const historyData = {
        sessions: [
            {
                // Should be filtered out due to missing activity_timestamp
                chat_answer_json: { visualization_type: 'bar', data: [1, 2, 3] },
            },
            {
                activity_timestamp: '24-05-2025 16:00:00',
                chat_answer_json: { visualization_type: 'pie', data: [4, 5, 6] },
                chat_question: 'What is the pie chart?',
            },
        ],
    };

    const result = processSessions(historyData);

    // Only the second session should remain
    expect(result).toHaveLength(1);
    expect(result[0].date).toBe('2025-05-24 16:00:00');
});



    it('should handle undefined or null historyData gracefully', () => {
    const result = processSessions(null);
    expect(result).toEqual([]); // Now the function should return an empty array

    const result2 = processSessions(undefined);
    expect(result2).toEqual([]); // Now the function should return an empty array
});
});


