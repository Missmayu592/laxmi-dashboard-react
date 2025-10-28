import { fireEvent, render, screen } from "@testing-library/react";
import MainContext from "../../../../contexts/MainContext";
import { HashRouter, useLocation, useNavigate } from "react-router-dom";
import ThemeContext from "../../../../contexts/ThemeContext";
import Sidebar, { fetchHistory, handleHistoryView, handleNewChat } from "../../../../shared/components/sidebar/Sidebar";
import Styles from "../../../../shared/components/sidebar/Sidebar.module.css"

// Mock the useNavigate hook
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

const testSidebar = () => {
  return render(
    <ThemeContext>
      <MainContext>
        <HashRouter>
          <Sidebar />
        </HashRouter>
      </MainContext>
    </ThemeContext>
  );
};

test("To test if Sidebar is rendering without crash", () => {
  testSidebar();
});


describe('fetchHistory', () => {
  const mockFetchApi = jest.fn();
  const mockSetHistory = jest.fn();
  const mockUrl = { history: { getpastHistory: 'mockUrl' } };
  const mockAllPaths = { '/mockPath': '123' };
  const mockPath = '/mockPath';
  const mockTabId = '456';

  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.setItem('token', 'mockToken');
    sessionStorage.setItem('user_id', 'mockUserId');
    jest.spyOn(console, 'log').mockImplementation(() => { }); // mock console.log to capture it
  });

  afterAll(() => {
    console.log.mockRestore();
  });

  it('should set history data when API call is successful', async () => {
    const mockResponse = { success: true, data: { history: 'mockData' } };
    mockFetchApi.mockResolvedValue(mockResponse);

    await fetchHistory(
      mockFetchApi,
      mockUrl,
      mockAllPaths,
      mockPath,
      mockTabId,
      mockSetHistory
    );

    expect(mockFetchApi).toHaveBeenCalledWith(
      'POST',
      'mockUrl',
      'mockToken',
      { emp_id: 'mockUserId', tab_id: '123' }
    );
    expect(console.log).toHaveBeenCalledWith("response?.data", { "history": "mockData" }); // ✅ cover console.log
    expect(mockSetHistory).toHaveBeenCalledWith({ history: 'mockData' });
  });

  it('should set empty history when API call returns success false', async () => {
    const mockResponse = { success: false, data: {} };
    mockFetchApi.mockResolvedValue(mockResponse);

    await fetchHistory(
      mockFetchApi,
      mockUrl,
      mockAllPaths,
      mockPath,
      mockTabId,
      mockSetHistory
    );

    expect(console.log).toHaveBeenCalledWith("response?.data", {}); // ✅ cover console.log with undefined data
    expect(mockSetHistory).toHaveBeenCalledWith({});
  });

  it('should set empty history on API error', async () => {
    mockFetchApi.mockRejectedValue(new Error('API Error'));

    await fetchHistory(
      mockFetchApi,
      mockUrl,
      mockAllPaths,
      mockPath,
      mockTabId,
      mockSetHistory
    );

    expect(mockSetHistory).toHaveBeenCalledWith({});
    expect(console.log).not.toHaveBeenCalled(); // ✅ log shouldn't happen on catch
  });

  it('should use tabId if path is not in allPaths', async () => {
    const mockResponse = { success: true, data: { history: 'otherData' } };
    mockFetchApi.mockResolvedValue(mockResponse);

    await fetchHistory(
      mockFetchApi,
      mockUrl,
      {}, // empty allPaths
      '/nonExistingPath',
      mockTabId,
      mockSetHistory
    );

    expect(mockFetchApi).toHaveBeenCalledWith(
      'POST',
      'mockUrl',
      'mockToken',
      { emp_id: 'mockUserId', tab_id: '456' }
    );
    expect(console.log).toHaveBeenCalledWith("response?.data", { "history": "otherData" });
    expect(mockSetHistory).toHaveBeenCalledWith({ history: 'otherData' });
  });
});


describe('handleHistoryView', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => { }); // Mock console.log
  });

  afterAll(() => {
    jest.restoreAllMocks(); // Restore all mocks after tests
  });

  it('should log the item and navigate with correct params when allPaths and path are not provided', () => {
    const mockItem = { id: 1, message: 'Test chat' };

    handleHistoryView(mockItem, mockNavigate, undefined, undefined);

    expect(console.log).toHaveBeenCalledWith("item from history", mockItem);
    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: mockItem, from: "sidebar", selectedPath: null }
    });
  });

  it('should log and navigate correctly when allPaths contains the path', () => {
    const mockItem = { id: 2, message: 'Another chat' };
    const mockAllPaths = { testPath: "/main/prompt/test" };
    const mockPath = "testPath";

    handleHistoryView(mockItem, mockNavigate, mockAllPaths, mockPath);

    expect(console.log).toHaveBeenCalledWith("item from history", mockItem);
    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: mockItem, from: "sidebar", selectedPath: "/main/prompt/test" }
    });
  });

  it('should handle missing path in allPaths gracefully', () => {
    const mockItem = { id: 3, message: 'No path chat' };
    const mockAllPaths = { anotherPath: "/main/prompt/another" };
    const mockPath = "nonExistentPath";

    handleHistoryView(mockItem, mockNavigate, mockAllPaths, mockPath);

    expect(console.log).toHaveBeenCalledWith("item from history", mockItem);
    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: mockItem, from: "sidebar", selectedPath: null }
    });
  });

  it('should handle empty item gracefully', () => {
    handleHistoryView(undefined, mockNavigate, undefined, undefined);

    expect(console.log).toHaveBeenCalledWith("item from history", undefined);
    expect(mockNavigate).toHaveBeenCalledWith("/main/ChatHistory", {
      state: { item: undefined, from: "sidebar", selectedPath: null }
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
    sessionStorage.setItem("user_id", "user123");
    sessionStorage.setItem("token", "test-token");
    jest.clearAllMocks();
  });
  it("should create a new chat and reset answers when successful", async () => {
    mockFetchApi.mockResolvedValueOnce({ success: true });
    await handleNewChat({
      fetchApi: mockFetchApi,
      url: mockUrl,
      allPaths: mockAllPaths,
      currentPath: mockCurrentPath,
      setAnswers: mockSetAnswers,
      setFetchLeftHistory: mockSetFetchLeftHistory,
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
    await handleNewChat({
      fetchApi: mockFetchApi,
      url: mockUrl,
      allPaths: mockAllPaths,
      currentPath: mockCurrentPath,
      setAnswers: mockSetAnswers,
      setFetchLeftHistory: mockSetFetchLeftHistory,
    });
    expect(mockFetchApi).toHaveBeenCalledTimes(1);
    expect(mockSetAnswers).not.toHaveBeenCalled();
    expect(mockSetFetchLeftHistory).not.toHaveBeenCalled();
  });
  it("should handle errors gracefully without breaking", async () => {
    mockFetchApi.mockRejectedValueOnce(new Error("API Error"));
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();
    await handleNewChat({
      fetchApi: mockFetchApi,
      url: mockUrl,
      allPaths: mockAllPaths,
      currentPath: mockCurrentPath,
      setAnswers: mockSetAnswers,
      setFetchLeftHistory: mockSetFetchLeftHistory,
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
    await handleNewChat({
      fetchApi: mockFetchApi,
      url: mockUrl,
      allPaths: mockAllPaths,
      currentPath: mockCurrentPath,
      setAnswers: mockSetAnswers,
      setFetchLeftHistory: mockSetFetchLeftHistory,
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
    await handleNewChat({
      fetchApi: mockFetchApi,
      url: mockUrl,
      allPaths: mockAllPaths,
      currentPath: mockCurrentPath,
      setAnswers: mockSetAnswers,
      setFetchLeftHistory: mockSetFetchLeftHistory,
    });
    expect(mockSetAnswers).toHaveBeenCalledTimes(1);
    expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));
    // Simulating the function call behavior
    const setAnswersCallback = mockSetAnswers.mock.calls[0][0];
    const prevAnswers = { answerTab1: ["some previous answer"] };
    const newAnswers = setAnswersCallback(prevAnswers);
    expect(newAnswers).toEqual({
      answerTab1: [],
    });
  });
});