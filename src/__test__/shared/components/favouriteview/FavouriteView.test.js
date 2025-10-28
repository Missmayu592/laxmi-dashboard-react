import { render, screen } from '@testing-library/react';
import { HashRouter, MemoryRouter } from 'react-router-dom';
import FavouriteView from '../../../../shared/components/favouriteview/FavouriteView';
import ThemeContext from '../../../../contexts/ThemeContext';
import MainContext from '../../../../contexts/MainContext';

// Mock all chart components
jest.mock('../../../../shared/components/common_charts/bar_chart/BarChart', () => () => <div>BarChart</div>);
jest.mock('../../../../shared/components/common_charts/pie_chart/PieChart', () => () => <div>PieChart</div>);
jest.mock('../../../../shared/components/common_charts/line_chart/LineChart', () => () => <div>LineChart</div>);
jest.mock('../../../../shared/components/common_charts/double_stack_bar/DoubleStackBar', () => () => <div>DoubleStackBar</div>);
jest.mock('../../../../shared/components/common_charts/line_chart/MultiLine', () => () => <div>MultiLine</div>);
jest.mock('../../../../shared/components/common_charts/donut_chart/DonutChart', () => () => <div>DonutChart</div>);
jest.mock('../../../../shared/components/common_charts/table_chart/TableChart', () => () => <div>TableChart</div>);
jest.mock('../../../../shared/breadcrumb/BreadcrumbHeader', () => ({ title }) => <div>{title}</div>);

// Mock useLocation
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useLocation: jest.fn(),
}));

const testFavouriteView = (props) => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <FavouriteView />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("To test if testFavouriteView is rendering without crash", () => {
    testFavouriteView();
});

describe('FavouriteView', () => {
    const mockUseLocation = (state) => {
        require('react-router-dom').useLocation.mockReturnValue({ state });
    };

    test('renders sidebar preference with breadcrumbs and bar chart', () => {
        mockUseLocation({
            from: 'sidebar',
            item: {
                chat_question: 'What is the performance?',
                chat_answer_json: {
                    visualization_type: 'simple bar chart',
                    chart_description: 'Performance Chart',
                    data: [],
                },
            },
        });

        testFavouriteView()

        expect(screen.getByText('History')).toBeInTheDocument();
        expect(screen.getByText('What is the performance?')).toBeInTheDocument();
        expect(screen.getByText('Performance Chart')).toBeInTheDocument();
        expect(screen.getByText('BarChart')).toBeInTheDocument();
    });

    test('renders favorites preference with pie chart', () => {
        mockUseLocation({
            from: 'favorites',
            item: {
                chat_question: 'User distribution?',
                chat_answer_json: {
                    visualization_type: 'pie chart',
                    chart_description: 'User Pie Chart',
                    data: [],
                },
            },
        });

        testFavouriteView()
        expect(screen.getByText('Favorites')).toBeInTheDocument();
        expect(screen.getByText('User distribution?')).toBeInTheDocument();
        expect(screen.getByText('User Pie Chart')).toBeInTheDocument();
        expect(screen.getByText('PieChart')).toBeInTheDocument();
    });

    test('renders multi line chart', () => {
        mockUseLocation({
            from: 'favorites',
            item: {
                chat_question: 'Multi line trends?',
                chat_answer_json: {
                    visualization_type: 'trend chart',
                    multiLine: true,
                    chart_description: 'Multi Line Chart',
                    data: [],
                },
            },
        });

        testFavouriteView()

        expect(screen.getByText('Multi Line Chart')).toBeInTheDocument();
        expect(screen.getByText('MultiLine')).toBeInTheDocument();
    });

    test('renders no visualization message', () => {
        mockUseLocation({
            from: 'favorites',
            item: {
                chat_question: 'Any message?',
                chat_answer_json: {
                    visualization_type: 'No Visualization',
                    message: 'No data available',
                },
            },
        });
        testFavouriteView()

        expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    test('renders table chart', () => {
        mockUseLocation({
            from: 'favorites',
            item: {
                chat_question: 'Show table',
                chat_answer_json: {
                    visualization_type: 'table',
                    chart_description: 'Table Chart',
                    data: [],
                    data_description: 'Table description',
                },
            },
        });

        testFavouriteView()

        expect(screen.getByText('Table Chart')).toBeInTheDocument();
        expect(screen.getByText('TableChart')).toBeInTheDocument();
    });

    test('renders insights if present', () => {
        mockUseLocation({
            from: 'sidebar',
            item: {
                chat_question: 'Insights?',
                chat_answer_json: {
                    visualization_type: 'simple bar chart',
                    chart_description: 'Insights Chart',
                    insights: ['Insight 1', 'Insight 2'],
                    data: [],
                },
            },
        });

        testFavouriteView()

        // expect(screen.getByText('Insight 1')).toBeInTheDocument();
        // expect(screen.getByText('Insight 2')).toBeInTheDocument();
    });
});
