import { act, render, screen, fireEvent } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { contextData } from "../../../../contexts/MainContext";
import Sidebar, {
  fetchHistory,
  handleHistoryView,
  handleNewChat,
} from "../../../../shared/components/sidebar/Sidebar";

// Mock react-router-dom navigate + location
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(() => jest.fn()),
  useLocation: jest.fn(() => ({ pathname: "/main/prompt/loan-performance" })),
}));

// --- SIMPLE sessionStorage mock ---
const store = {};
const mockSessionStorage = {
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(store, key)
      ? store[key]
      : null;
  },
  setItem(key, value) {
    store[key] =
      value === null || value === undefined ? null : value.toString();
  },
  clear() {
    Object.keys(store).forEach((k) => delete store[k]);
  },
  removeItem(key) {
    delete store[key];
  },
};

Object.defineProperty(window, "sessionStorage", {
  value: mockSessionStorage,
});

// Mock decryptData with correct path
jest.mock(
  "../../../../shared/Encryptions/EncryptDecrypt",
  () => ({
    decryptData: jest.fn(() => "mock-role-name"),
  })
);

// ---------- Helper to render Sidebar safely ----------
const renderSidebar = (overrideContext = {}) => {
  // Ensure role is always valid JSON
  const mockRole = { ciphertext: "abc", iv: "123" };
  sessionStorage.setItem("role", JSON.stringify(mockRole));
  sessionStorage.setItem("firstName", "John");
  sessionStorage.setItem("lastName", "Doe");
  sessionStorage.setItem("datasetName", "Test Dataset");
  sessionStorage.setItem("tabId", "1");

  const baseContextValue = {
    fetchLeftHistory: false,
    setCurrentTab: jest.fn(),
    currentTab: "loan-performance",
    setAnalyzePrompt: jest.fn(),
    answers: {},
    setAnswers: jest.fn(),
    setFetchLeftHistory: jest.fn(),
    history: {},
    setHistory: jest.fn(),
    ...overrideContext,
  };

  return render(
    <contextData.Provider value={baseContextValue}>
      <HashRouter>
        <Sidebar />
      </HashRouter>
    </contextData.Provider>
  );
};

test("To test if Sidebar is rendering without crash", () => {
  renderSidebar();
});

// ======================================================
// fetchHistory tests
// ======================================================
describe("fetchHistory", () => {
  const mockFetchApi = jest.fn();
  const mockSetHistory = jest.fn();
  const mockUrl = { history: { getpastHistory: "mockUrl" } };
  const mockTabId = "456";

  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    sessionStorage.setItem("token", "mockToken");
    sessionStorage.setItem("userName", "mockUserName");
    sessionStorage.setItem("userId", "mockUserId");
  });

  it("should set history data when API call is successful", async () => {
    const mockResponse = { success: true, data: { history: "mockData" } };
    mockFetchApi.mockResolvedValue(mockResponse);

    await act(async () => {
      await fetchHistory(mockFetchApi, mockUrl, mockTabId, mockSetHistory);
    });

    expect(mockFetchApi).toHaveBeenCalledWith(
      "POST",
      "mockUrl",
      "mockToken",
      {
        dataset_id: "456",
        username: "mockUserName",
      }
    );
    expect(mockSetHistory).toHaveBeenCalledWith({ history: "mockData" });
  });

  it("should set empty history when API call returns success false", async () => {
    const mockResponse = { success: false, data: {} };
    mockFetchApi.mockResolvedValue(mockResponse);

    await act(async () => {
      await fetchHistory(mockFetchApi, mockUrl, mockTabId, mockSetHistory);
    });

    expect(mockSetHistory).toHaveBeenCalledWith({});
  });

  it("should set empty history on API error", async () => {
    mockFetchApi.mockRejectedValue(new Error("API Error"));

    await act(async () => {
      await fetchHistory(mockFetchApi, mockUrl, mockTabId, mockSetHistory);
    });

    expect(mockSetHistory).toHaveBeenCalledWith({});
  });
});

 
describe("handleHistoryView", () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should navigate with selectedPath null when allPaths and path are not provided", () => {
    const mockItem = { id: 1, message: "Test chat" };
    handleHistoryView(mockItem, mockNavigate, undefined, undefined);

    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: mockItem, from: "sidebar", selectedPath: null },
    });
  });

  it("should navigate correctly when allPaths contains the path", () => {
    const mockItem = { id: 2, message: "Another chat" };
    const mockAllPaths = { "/main/prompt/test": 2 };
    const mockPath = "/main/prompt/test";

    handleHistoryView(mockItem, mockNavigate, mockAllPaths, mockPath);

    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: mockItem, from: "sidebar", selectedPath: 2 },
    });
  });

  it("should handle missing path in allPaths gracefully", () => {
    const mockItem = { id: 3, message: "No path chat" };
    const mockAllPaths = { "/main/prompt/another": 3 };
    const mockPath = "/main/prompt/nonExistent";

    handleHistoryView(mockItem, mockNavigate, mockAllPaths, mockPath);

    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: mockItem, from: "sidebar", selectedPath: null },
    });
  });

  it("should handle empty item gracefully", () => {
    handleHistoryView(undefined, mockNavigate, undefined, undefined);

    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: undefined, from: "sidebar", selectedPath: null },
    });
  });
});

 
describe("handleNewChat", () => {
  const mockFetchApi = jest.fn();
  const mockSetAnswers = jest.fn();
  const mockSetFetchLeftHistory = jest.fn();
  const mockUrl = {
    prompt: {
      newChat: "/newChat",
    },
  };
  const mockAllPaths = { path1: 1 };
  const mockCurrentPath = "path1";

  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    sessionStorage.setItem("userId", "user123");
    sessionStorage.setItem("token", "test-token");
  });

  it("should create a new chat and reset answers when successful", async () => {
    mockFetchApi.mockResolvedValueOnce({ success: true });

    await act(async () => {
      await handleNewChat({
        fetchApi: mockFetchApi,
        url: mockUrl,
        allPaths: mockAllPaths,
        currentPath: mockCurrentPath,
        setAnswers: mockSetAnswers,
        setFetchLeftHistory: mockSetFetchLeftHistory,
      });
    });

    expect(mockFetchApi).toHaveBeenCalledWith(
      "POST",
      "/newChat",
      "test-token",
      {
        emp_id: "user123",
        tab_id: 1,
      }
    );
    expect(mockSetAnswers).toHaveBeenCalledTimes(1);
    expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));
    expect(mockSetFetchLeftHistory).toHaveBeenCalledWith(true);
  });

  it("should not reset answers if the API response is unsuccessful", async () => {
    mockFetchApi.mockResolvedValueOnce({ success: false });

    await act(async () => {
      await handleNewChat({
        fetchApi: mockFetchApi,
        url: mockUrl,
        allPaths: mockAllPaths,
        currentPath: mockCurrentPath,
        setAnswers: mockSetAnswers,
        setFetchLeftHistory: mockSetFetchLeftHistory,
      });
    });

    expect(mockFetchApi).toHaveBeenCalledTimes(1);
    expect(mockSetAnswers).not.toHaveBeenCalled();
    expect(mockSetFetchLeftHistory).not.toHaveBeenCalled();
  });

  it("should handle errors gracefully without breaking", async () => {
    mockFetchApi.mockRejectedValueOnce(new Error("API Error"));
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await act(async () => {
      await handleNewChat({
        fetchApi: mockFetchApi,
        url: mockUrl,
        allPaths: mockAllPaths,
        currentPath: mockCurrentPath,
        setAnswers: mockSetAnswers,
        setFetchLeftHistory: mockSetFetchLeftHistory,
      });
    });

    expect(mockFetchApi).toHaveBeenCalledTimes(1);
    expect(mockSetAnswers).not.toHaveBeenCalled();
    expect(mockSetFetchLeftHistory).not.toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalledWith(
      "New chat error:",
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });

  it("should use the correct tab_id and emp_id from sessionStorage", async () => {
    mockFetchApi.mockResolvedValueOnce({ success: true });

    await act(async () => {
      await handleNewChat({
        fetchApi: mockFetchApi,
        url: mockUrl,
        allPaths: mockAllPaths,
        currentPath: mockCurrentPath,
        setAnswers: mockSetAnswers,
        setFetchLeftHistory: mockSetFetchLeftHistory,
      });
    });

    expect(mockFetchApi).toHaveBeenCalledWith(
      "POST",
      "/newChat",
      "test-token",
      {
        emp_id: "user123",
        tab_id: 1,
      }
    );
  });

  it("should reset answers correctly with the expected key format", async () => {
    mockFetchApi.mockResolvedValueOnce({ success: true });

    await act(async () => {
      await handleNewChat({
        fetchApi: mockFetchApi,
        url: mockUrl,
        allPaths: mockAllPaths,
        currentPath: mockCurrentPath,
        setAnswers: mockSetAnswers,
        setFetchLeftHistory: mockSetFetchLeftHistory,
      });
    });

    expect(mockSetAnswers).toHaveBeenCalledTimes(1);
    expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));

    const setAnswersCallback = mockSetAnswers.mock.calls[0][0];
    const prevAnswers = { answerTab1: ["some previous answer"] };
    const newAnswers = setAnswersCallback(prevAnswers);

    expect(newAnswers).toEqual({
      answerTab1: [],
    });
  });
});

 
describe("Sidebar history rendering and interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    const mockRole = { ciphertext: "abc", iv: "123" };
    sessionStorage.setItem("role", JSON.stringify(mockRole));
    sessionStorage.setItem("firstName", "John");
    sessionStorage.setItem("lastName", "Doe");
    sessionStorage.setItem("datasetName", "Test Dataset");
    sessionStorage.setItem("tabId", "1");
  });

  it("renders history groups and shows View More / View Less correctly", () => {
    const historyMock = {
      today: [
        {
          id: 1,
          panel_chat_question: "Today Q1",
          chats: { id: "c1" },
        },
        {
          id: 2,
          panel_chat_question: "Today Q2",
          chats: { id: "c2" },
        },
        {
          id: 3,
          panel_chat_question: "Today Q3",
          chats: { id: "c3" },
        },
        {
          id: 4,
          panel_chat_question: "Today Q4",
          chats: { id: "c4" },
        },
      ],
      last_7_days: [
        {
          id: 5,
          panel_chat_question: "Last7 Q1",
          chats: { id: "c5" },
        },
      ],
    };

    const contextValue = {
      fetchLeftHistory: false,
      setCurrentTab: jest.fn(),
      currentTab: "loan-performance",
      setAnalyzePrompt: jest.fn(),
      answers: {},
      setAnswers: jest.fn(),
      setFetchLeftHistory: jest.fn(),
      history: historyMock,
      setHistory: jest.fn(),
    };

    render(
      <contextData.Provider value={contextValue}>
        <HashRouter>
          <Sidebar />
        </HashRouter>
      </contextData.Provider>
    );

    // Group titles from "past" map
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Last 7 Days")).toBeInTheDocument();

    // Today has 4 items; only first 3 visible initially
    expect(screen.getByText("Today Q1")).toBeInTheDocument();
    expect(screen.getByText("Today Q2")).toBeInTheDocument();
    expect(screen.getByText("Today Q3")).toBeInTheDocument();
    expect(screen.queryByText("Today Q4")).not.toBeInTheDocument();

    const viewMoreButton = screen.getByText("View More");
    expect(viewMoreButton).toBeInTheDocument();

    // Click View More -> 4th appears & button becomes View Less
    fireEvent.click(viewMoreButton);
    expect(screen.getByText("Today Q4")).toBeInTheDocument();
    expect(screen.getByText("View Less")).toBeInTheDocument();

    // Click View Less -> 4th hidden again
    fireEvent.click(screen.getByText("View Less"));
    expect(screen.queryByText("Today Q4")).not.toBeInTheDocument();
  });

  it("navigates with item.chats when a history question is clicked", () => {
    const historyMock = {
      today: [
        {
          id: 1,
          panel_chat_question: "Today Q1",
          chats: { id: "chat-1" },
        },
      ],
    };

    const mockNavigate = jest.fn();
    const { useNavigate } = require("react-router-dom");
    useNavigate.mockReturnValue(mockNavigate);

    const contextValue = {
      fetchLeftHistory: false,
      setCurrentTab: jest.fn(),
      currentTab: "loan-performance",
      setAnalyzePrompt: jest.fn(),
      answers: {},
      setAnswers: jest.fn(),
      setFetchLeftHistory: jest.fn(),
      history: historyMock,
      setHistory: jest.fn(),
    };

    render(
      <contextData.Provider value={contextValue}>
        <HashRouter>
          <Sidebar />
        </HashRouter>
      </contextData.Provider>
    );

    const question = screen.getByText("Today Q1");
    fireEvent.click(question);


    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: {
        item: { id: "chat-1" },
        from: "sidebar",
        selectedPath: null,
      },
    });
  });
});
