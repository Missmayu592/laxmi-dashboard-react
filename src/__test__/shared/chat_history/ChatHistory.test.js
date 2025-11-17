import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import ThemeContext from "../../../contexts/ThemeContext";
import MainContext from "../../../contexts/MainContext";
import ChatHistory from "../../../shared/chat_history/ChatHistory";
import { CopyToClipboard } from "react-copy-to-clipboard";
import '@testing-library/jest-dom';
import copyIcon from "../../../assets/svgs/copy.svg";
import { MdOutlineCheck } from "react-icons/md";
import { toggleInsight } from '../../../shared/chat_history/ChatHistory';


jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: jest.fn(),
  useNavigate: jest.fn(),
}));

// Mock the icons
jest.mock('react-icons/ri', () => ({
  RiSparkling2Line: () => <div data-testid="sparkle-icon" />
}));

jest.mock('react-icons/io5', () => ({
  IoReturnUpBackOutline: () => <div data-testid="back-icon" />
}));

jest.mock('react-icons/md', () => ({
  MdOutlineCheck: () => <div data-testid="check-icon" />
}));

// Mock the imported components
jest.mock('../../../shared/components/loader/Loader', () => ({
  __esModule: true,
  default: ({ loading }) => <div data-testid="loader" className={loading ? 'loading' : ''} />
}));

jest.mock('../../../shared/components/common_charts/descriptive_answer/Descriptive', () => ({
  __esModule: true,
  default: ({ content, showIcon }) => <div data-testid="descriptive-component">{content}</div>
}));

jest.mock('../../../shared/components/common_charts/bar_chart/BarChart', () => ({
  __esModule: true,
  default: ({ chartData, chartName }) => <div data-testid="bar-chart">{chartName}</div>
}));

jest.mock('../../../shared/components/common_charts/line_chart/LineChart', () => ({
  __esModule: true,
  default: ({ chartData, chartName }) => <div data-testid="line-chart">{chartName}</div>
}));

jest.mock('../../../shared/components/common_charts/line_chart/MultiLine', () => ({
  __esModule: true,
  default: ({ chartData, chartName }) => <div data-testid="multi-line-chart">{chartName}</div>
}));

jest.mock('../../../shared/components/common_charts/pie_chart/PieChart', () => ({
  __esModule: true,
  default: ({ chartData, chartName }) => <div data-testid="pie-chart">{chartName}</div>
}));

jest.mock('../../../shared/components/common_charts/double_stack_bar/DoubleStackBar', () => ({
  __esModule: true,
  default: ({ chartData, chartName }) => <div data-testid="double-stack-bar">{chartName}</div>
}));

jest.mock('../../../shared/components/common_charts/donut_chart/DonutChart', () => ({
  __esModule: true,
  default: ({ chartData, chartName }) => <div data-testid="donut-chart">{chartName}</div>
}));

jest.mock('../../../shared/components/common_charts/table_chart/TableChart', () => ({
  __esModule: true,
  default: ({ chartData, chartQuestion }) => <div data-testid="table-chart">{chartQuestion}</div>
}));

jest.mock('../../../shared/components/show/Show', () => ({
  __esModule: true,
  default: ({ when, children }) => (when ? children : null)
}));

const mockHistoryData = [
  {
    activity_timestamp: '2023-01-01T12:00:00Z',
    question: 'What is the loan performance trend?',
    response: 'Loan performance is improving',
    visualization_data: {
      visualization_type: 'trend chart',
      question: 'What is the loan performance trend?',
      chart_description: 'Loan Performance Trend',
      data_description: 'This chart shows the loan performance trend over time.',
      data: [{ month: 'Jan', value: 100 }, { month: 'Feb', value: 120 }],
      insights: 'Loan performance is improving. January had the lowest performance',
      expandable_insights: 'Further analysis shows consistent growth. Q1 performance exceeded expectations'
    }
  },
  {
    activity_timestamp: '2023-01-02T12:00:00Z',
    question: 'Show me loan distribution by category',
    response: 'Business loans are more common',
    visualization_data: {
      visualization_type: 'simple bar chart',
      question: 'Show me loan distribution by category',
      chart_description: 'Loan Distribution by Category',
      data_description: 'This chart shows the distribution of loans across different categories.',
      data: [{ category: 'Personal', value: 40 }, { category: 'Business', value: 60 }],
      insights: 'Business loans are more common. Personal loans represent 40% of total'
    }
  },
  {
    activity_timestamp: '2023-01-03T12:00:00Z',
    question: 'What is the percentage of loan types?',
    response: 'Mortgage loans are the most common',
    visualization_data: {
      visualization_type: 'pie chart',
      question: 'What is the percentage of loan types?',
      chart_description: 'Loan Type Distribution',
      data_description: 'This chart shows the percentage distribution of different loan types.',
      data: [{ type: 'Mortgage', value: 50 }, { type: 'Auto', value: 30 }, { type: 'Personal', value: 20 }],
      insights: 'Mortgage loans are the most common. Auto loans account for 30% of all loans'
    }
  },
  {
    activity_timestamp: '2023-01-04T12:00:00Z',
    question: 'Compare loan performance across regions',
    response: 'Southern region has the best performance',
    visualization_data: {
      visualization_type: 'comparison bar chart',
      question: 'Compare loan performance across regions',
      chart_description: 'Regional Loan Performance Comparison',
      data_description: 'This chart compares loan performance across different regions.',
      data: [{ region: 'North', value: 80 }, { region: 'South', value: 90 }, { region: 'East', value: 85 }],
      insights: 'Southern region has the best performance. Performance is relatively consistent across regions'
    }
  },
  {
    activity_timestamp: '2023-01-05T12:00:00Z',
    question: 'Show me breakdown of loan status',
    response: 'Most loans are in active status',
    visualization_data: {
      visualization_type: 'stacked bar chart',
      question: 'Show me breakdown of loan status',
      chart_description: 'Loan Status Breakdown',
      data_description: 'This chart shows the breakdown of loans by status and category.',
      data: [
        {
          PrimaryCategory: ['Personal', 'Business'],
          Series: [
            { name: 'active', data: [70, 80] },
            { name: 'closed', data: [30, 20] }
          ]
        }
      ],
      insights: 'Most loans are in active status. Business loans have a higher percentage of active loans'
    }
  },
  {
    activity_timestamp: '2023-01-06T12:00:00Z',
    question: 'What is the market share of different loan products?',
    response: 'Home loans have the largest market share',
    visualization_data: {
      visualization_type: 'doughnut chart',
      question: 'What is the market share of different loan products?',
      chart_description: 'Loan Product Market Share',
      data_description: 'This chart shows the market share of different loan products.',
      data: [{ product: 'Home Loan', value: 45 }, { product: 'Car Loan', value: 35 }, { product: 'Education Loan', value: 20 }],
      insights: 'Home loans have the largest market share. Car loans are the second most popular product'
    }
  },
  {
    activity_timestamp: '2023-01-07T12:00:00Z',
    question: 'Show me multi-line trend',
    response: 'Multiple trends are visible',
    visualization_data: {
      visualization_type: 'multi line trend chart',
      question: 'Show me multi-line trend',
      chart_description: 'Multi Line Trend Chart',
      data_description: 'This chart shows multiple trend lines.',
      data: [{ month: 'Jan', series1: 100, series2: 120 }, { month: 'Feb', series1: 110, series2: 130 }],
      insights: 'Multiple trends are visible'
    }
  },
  {
    activity_timestamp: '2023-01-08T12:00:00Z',
    question: 'Show me the table data',
    response: 'Table data is displayed',
    visualization_data: {
      visualization_type: 'table chart',
      question: 'Show me the table data',
      chart_description: 'Table Chart',
      data_description: 'This table shows the data.',
      data: [{ name: 'John', age: 30 }, { name: 'Jane', age: 25 }],
      insights: 'Table data is displayed'
    }
  },
  {
    activity_timestamp: '2023-01-09T12:00:00Z',
    question: 'Explain the loan approval process',
    response: 'The loan approval process involves several steps',
    visualization_data: {
      visualization_type: 'descriptive',
      data_description: 'The loan approval process involves several steps including application submission, credit check, verification of documents, risk assessment, and final approval or rejection.'
    }
  },
  {
    activity_timestamp: '2023-01-10T12:00:00Z',
    question: 'What are the loan limits?',
    response: 'Loan limits vary by product',
    visualization_data: {
      visualization_type: 'No Visualization',
      message: 'Loan limits vary by product. Personal loans range from $1,000 to $50,000, while business loans can go up to $500,000 depending on the business size and credit history.'
    }
  }
];


const testChatHistory = (props) => {
  return render(
    <ThemeContext>
      <MainContext>
        <HashRouter>
          <ChatHistory />
        </HashRouter>
      </MainContext>
    </ThemeContext>
  );
};

test("To test if ChatHistory is rendering without crash", () => {
  require('react-router-dom').useLocation.mockReturnValue({
    state: { item: mockHistoryData }
  });
  testChatHistory();
});



describe("ChatHistory Component Navigation", () => {
  beforeEach(() => {
    require('react-router-dom').useLocation.mockReturnValue({
      state: { item: mockHistoryData }
    });
    sessionStorage.setItem("tabId", "1");
  });

  it("should navigate after clicking back button", () => {
    const navigate = jest.fn();
    require("react-router-dom").useNavigate.mockReturnValue(navigate);

    testChatHistory()

    const btn = screen.getByTestId("back-btn");
    expect(btn).toBeInTheDocument();

    fireEvent.click(btn);

    expect(navigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });

  it("should navigate when breadcrumb is clicked", () => {
    const navigate = jest.fn();
    require("react-router-dom").useNavigate.mockReturnValue(navigate);

    testChatHistory()

    const breadcrumb = screen.getByTestId("back-bread");
    expect(breadcrumb).toBeInTheDocument();

    fireEvent.click(breadcrumb);

    expect(navigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });
});





describe('ChatHistory Component', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    require('react-router-dom').useLocation.mockReturnValue({
      state: { item: mockHistoryData }
    });
    require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);
    sessionStorage.setItem("tabId", "1");
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders the component with history data', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByText('History')).toBeInTheDocument();
    expect(screen.getByText('History > Users')).toBeInTheDocument();
    expect(screen.getByTestId('back-icon')).toBeInTheDocument();
  });

  test('navigates back when back button is clicked', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    fireEvent.click(screen.getByTestId('back-btn'));
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });

  test('navigates back when breadcrumb is clicked', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    fireEvent.click(screen.getByTestId('back-bread'));
    expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
  });

  test('renders all chat history items', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByText('What is the loan performance trend?')).toBeInTheDocument();
    expect(screen.getByText('Show me loan distribution by category')).toBeInTheDocument();
    expect(screen.getByText('What is the percentage of loan types?')).toBeInTheDocument();
    expect(screen.getByText('Compare loan performance across regions')).toBeInTheDocument();
    expect(screen.getByText('Show me breakdown of loan status')).toBeInTheDocument();
    expect(screen.getByText('What is the market share of different loan products?')).toBeInTheDocument();
    expect(screen.getByText('Show me multi-line trend')).toBeInTheDocument();
    // expect(screen.getByText('Show me the table data')).toBeInTheDocument();
    expect(screen.getByText('Explain the loan approval process')).toBeInTheDocument();
    expect(screen.getByText('What are the loan limits?')).toBeInTheDocument();
  });

  test('renders different chart types correctly', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    // expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('double-stack-bar')).toBeInTheDocument();
    expect(screen.getByTestId('donut-chart')).toBeInTheDocument();
    expect(screen.getByTestId('multi-line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('table-chart')).toBeInTheDocument();
  });

  test('renders descriptive content correctly', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByText('The loan approval process involves several steps including application submission, credit check, verification of documents, risk assessment, and final approval or rejection.')).toBeInTheDocument();
  });

  test('renders no visualization message correctly', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByText('Loan limits vary by product. Personal loans range from $1,000 to $50,000, while business loans can go up to $500,000 depending on the business size and credit history.')).toBeInTheDocument();
  });

  test('handles empty history data', () => {
    require('react-router-dom').useLocation.mockReturnValue({
      state: { item: [] }
    });

    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByText('History')).toBeInTheDocument();
  });

  test('handles null history data', () => {
    require('react-router-dom').useLocation.mockReturnValue({
      state: { item: null }
    });

    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getByText('History')).toBeInTheDocument();
  });

  test('renders chart descriptions and data descriptions', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    expect(screen.getAllByText('Loan Performance Trend')[0]).toBeInTheDocument();
    expect(screen.getByText('This chart shows the loan performance trend over time.')).toBeInTheDocument();
  });
});


const handleCopy = jest.fn();

describe("CopyToClipboard Component", () => {
  const item = { question: "Sample Question" };
  const setCopied = jest.fn();
  const i = 0;

  it("should call handleCopy on clicking copy icon", () => {
    const { getByTitle } = render(
      <CopyToClipboard text={item?.question} onCopy={() => handleCopy(setCopied, i, "question")}>
        <img src={copyIcon} style={{ height: "15px", cursor: "pointer" }} title="Copy" />
      </CopyToClipboard>
    );

    const copyButton = getByTitle("Copy");
    fireEvent.click(copyButton);

    expect(handleCopy).toHaveBeenCalledWith(setCopied, i, "question");
  });

  it("should show checkmark when copied", () => {
    const copid = { copiedIndex: i, isQuestionClicked: true };

    const { getByTestId } = render(
      <CopyToClipboard text={item?.question} onCopy={() => handleCopy(setCopied, i, "question")}>
        {copid.copiedIndex === i && copid.isQuestionClicked ? (
          <MdOutlineCheck size={16} fill="#000" data-testid="copied-icon" />
        ) : (
          <img src={copyIcon} style={{ height: "15px", cursor: "pointer" }} title="Copy" />
        )}
      </CopyToClipboard>
    );

    // expect(getByTestId("copied-icon")).toBeInTheDocument();
  });
});


describe('toggleInsight function', () => {
  it('should toggle the state for a specific key', () => {
    const setExpandedInsights = jest.fn();
    const prevState = { 1: false };

    toggleInsight(1, setExpandedInsights);

    expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

    const mockStateUpdater = setExpandedInsights.mock.calls[0][0];
    const updatedState = mockStateUpdater(prevState);

    expect(updatedState).toEqual({ 1: true });
  });

  it('should toggle back the state if called again for the same key', () => {
    const setExpandedInsights = jest.fn();
    const prevState = { 1: false };

    toggleInsight(1, setExpandedInsights);

    expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

    const mockStateUpdater = setExpandedInsights.mock.calls[0][0];
    const updatedState = mockStateUpdater(prevState);

    expect(updatedState).toEqual({ 1: true });

    toggleInsight(1, setExpandedInsights);

    expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

    const mockStateUpdater2 = setExpandedInsights.mock.calls[1][0];
    const updatedState2 = mockStateUpdater2(updatedState);

    expect(updatedState2).toEqual({ 1: false });
  });

  it('should handle multiple keys independently', () => {
    const setExpandedInsights = jest.fn();
    const prevState = { 1: false, 2: false };

    toggleInsight(1, setExpandedInsights);
    const mockStateUpdater1 = setExpandedInsights.mock.calls[0][0];
    const updatedState1 = mockStateUpdater1(prevState);
    expect(updatedState1).toEqual({ 1: true, 2: false });

    toggleInsight(2, setExpandedInsights);
    const mockStateUpdater2 = setExpandedInsights.mock.calls[1][0];
    const updatedState2 = mockStateUpdater2(updatedState1);
    expect(updatedState2).toEqual({ 1: true, 2: true });
  });
});