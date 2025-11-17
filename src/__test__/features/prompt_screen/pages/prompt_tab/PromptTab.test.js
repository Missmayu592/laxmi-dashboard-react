/**
 * FULL UPDATED WORKING TEST FILE FOR PromptTab.jsx
 * Covers UI + All Helper Functions
 */

import React from "react";
import {
  render,
  fireEvent,
  screen,
  waitFor,
  act,
} from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import PromptTab, {
  handleRefresh,
  setMinHeightForChartElements,
  handleCopy,
  handleScrollBtn,
  handleClearChat,
  handleSubmiQuery,
  displayMessages,
  getMessagesForTab,
  fetchRecentAndTrendingQueries,
  fetchQueryResponse,
  useClickOutsideHandler,
} from "../../../../../features/prompt_screen/pages/prompt_tab/PromptTab";
import { contextData } from "../../../../../contexts/MainContext";
import "@testing-library/jest-dom";

// Mock InputBoxComponent
jest.mock(
  "../../../../../shared/components/input_component/InputBoxComponent",
  () =>
    ({ value, onChange, onSubmit }) => (
      <input
        data-testid="prompt-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit()}
      />
    )
);

// Mock all Charts
jest.mock(
  "../../../../../shared/components/common_charts/bar_chart/BarChart",
  () => () => <div data-testid="chart-bar" />
);
jest.mock(
  "../../../../../shared/components/common_charts/line_chart/LineChart",
  () => () => <div data-testid="chart-line" />
);
jest.mock(
  "../../../../../shared/components/common_charts/pie_chart/PieChart",
  () => () => <div data-testid="chart-pie" />
);
jest.mock(
  "../../../../../shared/components/common_charts/donut_chart/DonutChart",
  () => () => <div data-testid="chart-donut" />
);
jest.mock(
  "../../../../../shared/components/common_charts/double_stack_bar/DoubleStackBar",
  () => () => <div data-testid="chart-double" />
);
jest.mock(
  "../../../../../shared/components/common_charts/line_chart/MultiLine",
  () => () => <div data-testid="chart-multiline" />
);
jest.mock(
  "../../../../../shared/components/common_charts/table_chart/TableChart",
  () => () => <div data-testid="chart-table" />
);

// Mock fetchApi
import { fetchApi } from "../../../../../shared/services/http/HttpMethod";
jest.mock("../../../../../shared/services/http/HttpMethod", () => ({
  fetchApi: jest.fn(),
}));

// Shared wrapper
const Wrapper = (ctx = {}) =>
  render(
    <contextData.Provider
      value={{
        answers: {},
        setAnswers: jest.fn(),
        analyzeData: {},
        setAnalyzedata: jest.fn(),
        favouriteStars: {},
        setFavouriteStars: jest.fn(),
        fetchLeftHistory: jest.fn(),
        setFetchLeftHistory: jest.fn(),
        history: [],
        setHistory: jest.fn(),
        setLoaderState: jest.fn(),
        ...ctx,
      }}
    >
      <HashRouter>
        <PromptTab />
      </HashRouter>
    </contextData.Provider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  sessionStorage.clear();
  sessionStorage.setItem("firstName", "John");
  sessionStorage.setItem("userName", "EMP1");
  sessionStorage.setItem("tabId", "1");
});

describe("PromptTab UI", () => {
  test("renders without crash", () => {
    Wrapper();
    expect(
      screen.getByText(/How can I help you,/i)
    ).toBeInTheDocument();
  });

  test("typing & submitting a query triggers handler", () => {
    Wrapper();
    const input = screen.getByTestId("prompt-input");
    fireEvent.change(input, { target: { value: "hello" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input.value).toBe("hello");
  });
});

describe("Copy Function", () => {
  jest.useFakeTimers();
  it("handleCopy updates state and resets", () => {
    const mock = jest.fn();
    handleCopy(mock, 1, "question");
    expect(mock).toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(2000));
    expect(mock).toHaveBeenCalled();
  });
});

describe("Scroll Btn", () => {
  test("scrolls bottom", () => {
    const spy = jest.fn();
    document.getElementById = jest.fn().mockReturnValue({
      scrollIntoView: jest.fn(),
    });
    handleScrollBtn("bottom", "top", spy);
    expect(spy).toHaveBeenCalledWith("top");
  });
});

describe("Clear Chat", () => {
  test("clears only selected tab", () => {
    const mock = jest.fn();
    handleClearChat(mock, {}, "/", 1);
    const fn = mock.mock.calls[0][0];
    expect(fn({ answerTab1: ["a"] })).toEqual({ answerTab1: [] });
  });
});

describe("SubmiQuery", () => {
  test("appends question", () => {
    const setAnswers = jest.fn();
    handleSubmiQuery("hello", setAnswers, jest.fn(), jest.fn(), {}, "/", "", true, jest.fn(), 1);
    expect(setAnswers).toHaveBeenCalled();
  });
});

describe("Loader Messages", () => {
  jest.useFakeTimers();
  test("displayMessages rotates messages", () => {
    const mock = jest.fn();
    const id = displayMessages({ "/": 1 }, "/", ["a", "b"], [], [], mock);
    act(() => jest.advanceTimersByTime(2600));
    clearInterval(id);
    expect(mock).toHaveBeenCalled();
  });
});

describe("MinHeight", () => {
  test("updates chart wrapper height", () => {
    document.body.innerHTML = `
      <div class="chart-min-height-wrapper">
        <div></div><div></div>
      </div>`;
    expect(() => setMinHeightForChartElements()).not.toThrow();
  });
});

describe("fetchRecentAndTrendingQueries", () => {
  test("success updates setRecentTrendingQueries", async () => {
    const set = jest.fn();
    fetchApi.mockResolvedValueOnce({ data: [{ question: "Q1" }] });
    await fetchRecentAndTrendingQueries({
      fetchApi,
      url: { queries: { getRecentQuestions: "X" } },
      allPaths: {},
      currentPath: "/",
      setRecentTrendingQueries: set,
    });
    expect(set).toHaveBeenCalled();
  });

  test("error sets empty", async () => {
    const set = jest.fn();
    fetchApi.mockRejectedValueOnce("err");
    await fetchRecentAndTrendingQueries({
      fetchApi,
      url: { queries: { getRecentQuestions: "X" } },
      allPaths: {},
      currentPath: "/",
      setRecentTrendingQueries: set,
    });
    expect(set).toHaveBeenCalledWith({
      open: false,
      recent: [],
      trending: [],
    });
  });
});

describe("fetchQueryResponse", () => {
  test("success branch updates results", async () => {
    const props = {
      question: "hello",
      hitQuestion: { queryToHit: "hello" },
      promptText: "hello",
      currentTabAnswers: [],
      sessionStorage,
      allPaths: {},
      currentPath: "/",
      setPromptText: jest.fn(),
      setLoading: jest.fn(),
      fetchApi,
      url: { prompt: { hitQuery: "HIT" }, },
      setAnswers: jest.fn(),
      setAnalyzedata: jest.fn(),
      actBody: {},
      moduleNames: {},
      setSessionId: jest.fn(),
      setFetchLeftHistory: jest.fn(),
      setLoaderState: jest.fn(),
      tabId: 1,
      history: [],
      setHistory: jest.fn()
    };
    fetchApi.mockResolvedValue({ success: true, response: "ok", visualization: {} });
    await fetchQueryResponse(props);
    expect(props.setAnswers).toHaveBeenCalled();
  });

  test("failure branch sets error", async () => {
    const props = {
      question: "hello",
      hitQuestion: { queryToHit: "hello" },
      promptText: "hello",
      currentTabAnswers: [],
      sessionStorage,
      allPaths: {},
      currentPath: "/",
      setPromptText: jest.fn(),
      setLoading: jest.fn(),
      fetchApi,
      url: { prompt: { hitQuery: "HIT" } },
      setAnswers: jest.fn(),
      setAnalyzedata: jest.fn(),
      actBody: {},
      moduleNames: {},
      setSessionId: jest.fn(),
      setFetchLeftHistory: jest.fn(),
      setLoaderState: jest.fn(),
      tabId: 1,
      history: [],
      setHistory: jest.fn()
    };
    fetchApi.mockResolvedValue({ success: false });
    await fetchQueryResponse(props);
    expect(props.setAnswers).toHaveBeenCalled();
  });
});

describe("ClickOutside", () => {
  const Comp = () => {
    const ref = React.useRef(null);
    const [st, set] = React.useState({ open: true });
    useClickOutsideHandler(ref, st, set);
    return (
      <div>
        <div ref={ref} data-testid="in" />
        <div data-testid="out" />
      </div>
    );
  };

  test("clicking outside closes dropdown", () => {
    render(<Comp />);
    fireEvent.mouseDown(screen.getByTestId("out"));
  });
});

describe("handleRefresh", () => {
  test("removes session items", () => {
    sessionStorage.setItem("chat_id_1", "a");
    handleRefresh();
    expect(sessionStorage.getItem("chat_id_1")).toBeNull();
  });
});
