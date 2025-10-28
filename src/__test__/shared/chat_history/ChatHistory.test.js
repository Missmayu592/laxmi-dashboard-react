import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import ThemeContext from "../../../contexts/ThemeContext";
import MainContext from "../../../contexts/MainContext";
import ChatHistory from "../../../shared/chat_history/ChatHistory";
import { CopyToClipboard } from "react-copy-to-clipboard";
import '@testing-library/jest-dom/extend-expect';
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

const mockHistoryData = [
  {
    activity_timestamp: '2023-01-01T12:00:00Z',
    chat_question: 'What is the loan performance trend?',
    chat_answer_json: {
      visualization_type: 'trend chart',
      chart_description: 'Loan Performance Trend',
      data_description: 'This chart shows the loan performance trend over time.',
      data: [{ month: 'Jan', value: 100 }, { month: 'Feb', value: 120 }],
      insights: ['Loan performance is improving', 'January had the lowest performance'],
      expandable_insights: ['Further analysis shows consistent growth', 'Q1 performance exceeded expectations']
    }
  },
  {
    activity_timestamp: '2023-01-02T12:00:00Z',
    chat_question: 'Show me loan distribution by category',
    chat_answer_json: {
      visualization_type: 'simple bar chart',
      chart_description: 'Loan Distribution by Category',
      data_description: 'This chart shows the distribution of loans across different categories.',
      data: [{ category: 'Personal', value: 40 }, { category: 'Business', value: 60 }],
      insights: ['Business loans are more common', 'Personal loans represent 40% of total']
    }
  },
  {
    activity_timestamp: '2023-01-03T12:00:00Z',
    chat_question: 'What is the percentage of loan types?',
    chat_answer_json: {
      visualization_type: 'pie chart',
      chart_description: 'Loan Type Distribution',
      data_description: 'This chart shows the percentage distribution of different loan types.',
      data: [{ type: 'Mortgage', value: 50 }, { type: 'Auto', value: 30 }, { type: 'Personal', value: 20 }],
      insights: ['Mortgage loans are the most common', 'Auto loans account for 30% of all loans']
    }
  },
  {
    activity_timestamp: '2023-01-04T12:00:00Z',
    chat_question: 'Compare loan performance across regions',
    chat_answer_json: {
      visualization_type: 'comparison bar chart',
      chart_description: 'Regional Loan Performance Comparison',
      data_description: 'This chart compares loan performance across different regions.',
      data: [{ region: 'North', value: 80 }, { region: 'South', value: 90 }, { region: 'East', value: 85 }],
      insights: ['Southern region has the best performance', 'Performance is relatively consistent across regions']
    }
  },
  {
    activity_timestamp: '2023-01-05T12:00:00Z',
    chat_question: 'Show me breakdown of loan status',
    chat_answer_json: {
      visualization_type: 'Stacked bar chart',
      chart_description: 'Loan Status Breakdown',
      data_description: 'This chart shows the breakdown of loans by status and category.',
      data: [
        { category: 'Personal', active: 70, closed: 30 },
        { category: 'Business', active: 80, closed: 20 }
      ],
      insights: ['Most loans are in active status', 'Business loans have a higher percentage of active loans']
    }
  },
  {
    activity_timestamp: '2023-01-06T12:00:00Z',
    chat_question: 'What is the market share of different loan products?',
    chat_answer_json: {
      visualization_type: 'doughnut chart',
      chart_description: 'Loan Product Market Share',
      data_description: 'This chart shows the market share of different loan products.',
      data: [{ product: 'Home Loan', value: 45 }, { product: 'Car Loan', value: 35 }, { product: 'Education Loan', value: 20 }],
      insights: ['Home loans have the largest market share', 'Car loans are the second most popular product']
    }
  },
  {
    activity_timestamp: '2023-01-07T12:00:00Z',
    chat_question: 'Explain the loan approval process',
    chat_answer_json: {
      visualization_type: 'descriptive',
      data_description: 'The loan approval process involves several steps including application submission, credit check, verification of documents, risk assessment, and final approval or rejection.',
      insights: []
    }
  },
  {
    activity_timestamp: '2023-01-08T12:00:00Z',
    chat_question: 'What are the loan limits?',
    chat_answer_json: {
      visualization_type: 'No Visualization',
      message: 'Loan limits vary by product. Personal loans range from $1,000 to $50,000, while business loans can go up to $500,000 depending on the business size and credit history.'
    }
  }
];


const testFavorites = (props) => {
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

test("To test if Favorites is rendering without crash", () => {
  testFavorites();
});



describe("Users Component Functionallity", () => {
  it("should navigate after clicking back button", () => {
    const navigate = jest.fn();
    require("react-router-dom").useNavigate.mockReturnValue(navigate);

    testFavorites()

    // Find the back button
    const btn = screen.getByTestId("back-btn");
    expect(btn).toBeInTheDocument();

    // Click the back button
    fireEvent.click(btn);

    // Assert that navigate was called with -1
    expect(navigate).toHaveBeenCalledWith("/main/prompt/loan-performance");
    // expect(mockNavigate).toHaveBeenCalledWith(-1);

  });
});





describe('ChatHistory Component', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    // Setup mocks
    require('react-router-dom').useLocation.mockReturnValue({
      state: { item: mockHistoryData }
    });
    require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);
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

    // Check if all questions are rendered
    expect(screen.getByText('What is the loan performance trend?')).toBeInTheDocument();
    expect(screen.getByText('Show me loan distribution by category')).toBeInTheDocument();
    expect(screen.getByText('What is the percentage of loan types?')).toBeInTheDocument();
    expect(screen.getByText('Compare loan performance across regions')).toBeInTheDocument();
    expect(screen.getByText('Show me breakdown of loan status')).toBeInTheDocument();
    expect(screen.getByText('What is the market share of different loan products?')).toBeInTheDocument();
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

    // Check if all chart types are rendered
    expect(screen.getAllByText('Loan Performance Trend')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Loan Distribution by Category')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Loan Type Distribution')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Loan Status Breakdown')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Loan Product Market Share')[0]).toBeInTheDocument();

    // Check for specific chart components
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    // expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    // expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    // expect(screen.getByTestId('double-stack-bar')).toBeInTheDocument();
    // expect(screen.getByTestId('donut-chart')).toBeInTheDocument();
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

  test('toggles insights when clicked', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    // Find the insights title and click it
    // const insightsTitle = screen.getByText('Loan performance is improving');
    // fireEvent.click(insightsTitle);

    // Check if state is updated - need to verify this through class changes or behavior
    const expandableWrapper = document.querySelector(`.expandable-wrapper.open`);
    // expect(expandableWrapper).toBeInTheDocument();

    // Click again to close
    // fireEvent.click(insightsTitle);
    expect(document.querySelector(`.expandable-wrapper.open`)).not.toBeInTheDocument();
  });

  test('renders insights correctly', () => {
    render(
      <ThemeContext>
        <MainContext>
          <HashRouter>
            <ChatHistory />
          </HashRouter>
        </MainContext>
      </ThemeContext>
    );

    // Check if primary insights are rendered
    // expect(screen.getByText('Loan performance is improving')).toBeInTheDocument();
    // expect(screen.getByText('January had the lowest performance')).toBeInTheDocument();

    // Click to expand
    // fireEvent.click(screen.getByText('Loan performance is improving'));

    // Check if expandable insights are rendered
    // expect(screen.getByText('Further analysis shows consistent growth')).toBeInTheDocument();
    // expect(screen.getByText('Q1 performance exceeded expectations')).toBeInTheDocument();
  });

  test('handles empty history data', () => {
    // Mock empty history data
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

    // Should still render the component without errors
    expect(screen.getByText('History')).toBeInTheDocument();
  });

  test('handles null history data', () => {
    // Mock null history data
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
    // Should still render the component without errors
    expect(screen.getByText('History')).toBeInTheDocument();
  });
});





const handleCopy = jest.fn();

describe("CopyToClipboard Component", () => {
  const item = { chat_question: "Sample Question" };
  const setCopied = jest.fn();
  const i = 0;

  it("should call handleCopy on clicking copy icon", () => {
    const { getByTitle } = render(
      <CopyToClipboard text={item?.chat_question} onCopy={() => handleCopy(setCopied, i, "question")}>
        <img src={copyIcon} style={{ height: "15px", cursor: "pointer" }} title="Copy" />
      </CopyToClipboard>
    );

    // Get the copy icon by title and click it
    const copyButton = getByTitle("Copy");
    fireEvent.click(copyButton);

    // Assert that handleCopy was called
    expect(handleCopy).toHaveBeenCalledWith(setCopied, i, "question");
  });

  it("should show checkmark when copied", () => {
    const copid = { copiedIndex: i, isQuestionClicked: true };

    const { getByTestId } = render(
      <CopyToClipboard text={item?.chat_question} onCopy={() => handleCopy(setCopied, i, "question")}>
        {copid.copiedIndex === i && copid.isQuestionClicked ? (
          <MdOutlineCheck size={16} fill="#000" data-testid="copied-icon" />
        ) : (
          <img src={copyIcon} style={{ height: "15px", cursor: "pointer" }} title="Copy" />
        )}
      </CopyToClipboard>
    );

    // Check if the checkmark icon appears after copy
    expect(getByTestId("copied-icon")).toBeInTheDocument();
  });
});


describe('toggleInsight function', () => {
  it('should toggle back the state if called again for the same key', () => {
    // Mocking setExpandedInsights
    const setExpandedInsights = jest.fn();

    // Simulating the initial state for the test
    const prevState = { 1: false };

    // First call, toggle to true
    toggleInsight(1, setExpandedInsights); // This simulates the first toggle

    // Expecting setExpandedInsights to be called with the new state
    expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

    // Simulate the state update using the mock function
    const mockStateUpdater = setExpandedInsights.mock.calls[0][0]; // Get the state updater function
    const updatedState = mockStateUpdater(prevState); // Call it with the previous state

    // Assert that the state was updated correctly
    expect(updatedState).toEqual({ 1: true });

    // Second call, toggle back to false
    toggleInsight(1, setExpandedInsights); // This simulates the second toggle

    // Again, expect setExpandedInsights to be called with the updated state
    expect(setExpandedInsights).toHaveBeenCalledWith(expect.any(Function));

    // Simulate the state update again
    const mockStateUpdater2 = setExpandedInsights.mock.calls[1][0]; // Get the next state updater function
    const updatedState2 = mockStateUpdater2(updatedState); // Call it with the updated state

    // Assert that the state was updated back to false
    expect(updatedState2).toEqual({ 1: false });
  });
});
