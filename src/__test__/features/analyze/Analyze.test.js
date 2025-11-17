import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { HashRouter, useLocation } from 'react-router-dom';
import { contextData } from '../../../contexts/MainContext';
import Analyze, { currentBackPath } from '../../../features/analyze/Analyze';

// Mock CSS Modules
jest.mock('../../../features/analyze/Analyze.module.css', () => ({
  "main-container": "main-container",
  "backWrapper": "backWrapper",
  "breadcrums": "breadcrums",
  "content": "content",
  "response": "response",
  "question-wrapper": "question-wrapper",
  "question-container": "question-container",
  "aiAnswer": "aiAnswer",
  "aiIconImg": "aiIconImg",
  "validate": "validate",
  "collapsed": "collapsed",
  "title": "title",
  "titleHead": "titleHead",
  "validateOutput": "validateOutput",
  "responseMessage": "responseMessage",
  "output": "output",
  "query": "query",
}));

// Mock navigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: jest.fn(),
  useNavigate: () => mockNavigate,
}));

// Mock sessionStorage
let store = {};
Object.defineProperty(window, "sessionStorage", {
  value: {
    getItem: jest.fn((key) => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value.toString(); }),
    clear: jest.fn(() => { store = {}; }),
  }
});

// Mock scrollIntoView
window.HTMLElement.prototype.scrollIntoView = jest.fn();

// Helper renderer
const renderComponent = (contextValue, path = "/") => {
  useLocation.mockReturnValue({ pathname: path });
  return render(
    <contextData.Provider value={contextValue}>
      <HashRouter>
        <Analyze />
      </HashRouter>
    </contextData.Provider>
  );
};


/* ========================= currentBackPath ========================= */
describe("currentBackPath", () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  it("always returns loan-performance path when tabId = 1", () => {
    sessionStorage.setItem("tabId", "1");
    expect(currentBackPath()).toBe("/main/prompt/loan-performance");
  });

  it("still returns same path when tabId = 2", () => {
    sessionStorage.setItem("tabId", "2");
    expect(currentBackPath()).toBe("/main/prompt/loan-performance");
  });

  it("still returns same path when tabId missing", () => {
    expect(currentBackPath()).toBe("/main/prompt/loan-performance");
  });
});


/* ========================= Component Behavior ========================= */
describe("Analyze Component", () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  it('renders "No data to display." when no data present', () => {
    sessionStorage.setItem("tabId", "1");
    renderComponent({ analyzeData: { analyzeTab1: [] } });

    expect(screen.getByText("No data to display.")).toBeInTheDocument();
    expect(window.HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();
  });

  it("renders all fallback messages when fields missing", () => {
    sessionStorage.setItem("tabId", "1");
    const mockData = {
      analyzeTab1: [
        {
          question: null,
          responseJson: undefined,
          queryText: null,
          query_status: "OK",
          visualization_type: null
        }
      ]
    };
    renderComponent({ analyzeData: mockData });

    expect(screen.getByText("No question provided.")).toBeInTheDocument();
    expect(screen.getByText("No response available.")).toBeInTheDocument();
    expect(screen.getByText("No query provided.")).toBeInTheDocument();
  });

  it("renders <pre> for JSON object and array", () => {
    sessionStorage.setItem("tabId", "1");
    const mockData = {
      analyzeTab1: [
        {
          question: "Q1",
          responseJson: { status: "ok" },
          queryText: "Query 1",
          query_status: "OK",
          visualization_type: null
        },
        {
          question: "Q2",
          responseJson: ["item1", "item2"],
          queryText: "Query 2",
          query_status: "OK",
          visualization_type: null
        }
      ]
    };
    renderComponent({ analyzeData: mockData });

    expect(screen.getByText(/"status": "ok"/)).toBeInTheDocument();
    expect(screen.getByText(/\[\s*"item1",\s*"item2"\s*\]/)).toBeInTheDocument();
  });

  it("renders visualization ONLY when type is not null and not 'Descriptive'", () => {
    sessionStorage.setItem("tabId", "1");
    const mockData = {
      analyzeTab1: [
        { question: "Q1", visualization_type: "Bar", responseJson: "Resp", queryText: "Q", query_status: "Done" },
        { question: "Q2", visualization_type: "Descriptive", responseJson: "Resp", queryText: "Q", query_status: "Done" },
        { question: "Q3", visualization_type: null, responseJson: "Resp", queryText: "Q", query_status: "Done" }
      ]
    };
    renderComponent({ analyzeData: mockData });

    const trueSpan = screen.getByText("true");
    expect(trueSpan).toBeInTheDocument();
    expect(screen.getAllByText("true")).toHaveLength(1);

    expect(screen.getByText("Q1").closest(".response")).toContainElement(trueSpan);
    expect(screen.getByText("Q2").closest(".response")).not.toContainElement(trueSpan);
    expect(screen.getByText("Q3").closest(".response")).not.toContainElement(trueSpan);
  });

  it('assigns id="lastResponse" correctly and triggers scrollIntoView', () => {
    sessionStorage.setItem("tabId", "1");
    const mockData = {
      analyzeTab1: [
        { question: "First Question", responseJson: "1", query_status: "OK", queryText: "X", visualization_type: null },
        { question: "Last Question", responseJson: "2", query_status: "OK", queryText: "Y", visualization_type: null }
      ]
    };
    renderComponent({ analyzeData: mockData });

    const firstItem = screen.getByText("First Question").closest(".response");
    const lastItem = screen.getByText("Last Question").closest(".response");

    expect(firstItem).not.toHaveAttribute("id", "lastResponse");
    expect(lastItem).toHaveAttribute("id", "lastResponse");
    expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("navigates to previous page when breadcrumb is clicked", () => {
    sessionStorage.setItem("tabId", "1");
    renderComponent({ analyzeData: { analyzeTab1: [] } });

    fireEvent.click(screen.getByText("Analyze > Users"));
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });
});
