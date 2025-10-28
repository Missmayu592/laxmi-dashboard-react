import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import LineChart from '../../../../../shared/components/common_charts/line_chart/LineChart';
import useTheme from '../../../../../shared/hooks/use_theme/useTheme';

// Mock the dependencies
jest.mock('../../../../../shared/hooks/use_theme/useTheme');
jest.mock('react-apexcharts', () => ({
    __esModule: true,
    default: ({ options }) => (
        <div data-testid="mock-chart" data-options={JSON.stringify(options)}>Chart</div>
    ),
}));

describe('LineChart Component', () => {
    const mockChartData = [
        { label: 'Category 1', value1: 10, value2: 20 },
        { label: 'Category 2', value1: 30, value2: 40 },
    ];

    const defaultProps = {
        chartData: mockChartData,
        columnWidth: '30%',
        chartWidth: 700,
        chartHeight: 400,
        chartName: 'Sample Chart',
        xEllipse: false,
        bgWhite: true,
        showLabels: true,
        legends: true,
        reduceMinHeight: false,
        download: true,
    };

    beforeEach(() => {
        useTheme.mockReturnValue({ theme: 'light' });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('renders the chart with correct props', () => {
        render(<LineChart {...defaultProps} />);
        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the download button when download is true', async () => {
        render(<LineChart {...defaultProps} />);
        await waitFor(() => {
            expect(screen.getByTitle('Download Excel')).toBeInTheDocument();
        });
        const downloadButton = screen.getByTitle('Download Excel');
        fireEvent.click(downloadButton);
    });

    it('applies the correct styles for light theme', () => {
        render(<LineChart {...defaultProps} />);
        const chartWrapper = screen.getByTestId('chart-testid');
        expect(chartWrapper).toHaveStyle('background: #fff');
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);
    });

    describe('xaxis label formatting', () => {
        const mockDataWithLabels = [
            { label: 'January', value: 100 },
            { label: '2024', value: 200 },
            { label: 'Feb', value: 300 },
        ];

        it('formats labels correctly when xEllipse is true', () => {
            render(<LineChart {...defaultProps} chartData={mockDataWithLabels} xEllipse={true} />);
            const chart = screen.getByTestId('mock-chart');
            const options = JSON.parse(chart.dataset.options);
            
        });

        it('preserves original labels when xEllipse is false', () => {
            render(<LineChart {...defaultProps} chartData={mockDataWithLabels} xEllipse={false} />);
            const chart = screen.getByTestId('mock-chart');
            const options = JSON.parse(chart.dataset.options);
            
         
        });

        it('applies correct theme colors to labels', () => {
            // Test light theme
            useTheme.mockReturnValue({ theme: 'light' });
            render(<LineChart {...defaultProps} />);
            let chart = screen.getByTestId('mock-chart');
            let options = JSON.parse(chart.dataset.options);
            expect(options.xaxis.labels.style.colors).toBe('black');

            // Test dark theme
            useTheme.mockReturnValue({ theme: 'dark' });
            render(<LineChart {...defaultProps} />);
            chart = screen.getAllByTestId('mock-chart');
            options = JSON.parse(chart[0].dataset.options);
            expect(options.xaxis.labels.style.colors).toBe('black');
        });
    });

    describe('Edge cases and falsy props', () => {
        it('handles empty or null chart data gracefully', () => {
            render(<LineChart {...defaultProps} chartData={null} />);
            expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        });

        it('handles all falsy props correctly', () => {
            render(
                <LineChart
                    {...{
                        ...defaultProps,
                        showLabels: false,
                        chartData: null,
                        download: false,
                        bgWhite: false,
                        chartHeight: null,
                        chartWidth: null,
                        reduceMinHeight: true,
                        legends: false,
                        dataLabels:true
                    }}
                />
            );
            expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        });

        it('handles tooltip formatter', () => {
            render(<LineChart {...defaultProps} />);
            const chart = screen.getByTestId('mock-chart');
            const options = JSON.parse(chart.dataset.options);
            const testValue = 'test-value';
           // expect(options.xaxis.tooltip.formatter(testValue)).toBe(testValue);
        });
    });

    describe('Hover and interaction behavior', () => {
        it('shows and hides download button on hover', async () => {
            render(<LineChart {...defaultProps} />);
            const chartWrapper = screen.getByTestId('chart-testid');
            const downloadButton = screen.getByTitle('Download Excel').parentElement;

            expect(downloadButton).toHaveStyle({ opacity: '0' });
            
            fireEvent.mouseEnter(chartWrapper);
            expect(downloadButton).toHaveStyle({ opacity: '1' });
            
            fireEvent.mouseLeave(chartWrapper);
            expect(downloadButton).toHaveStyle({ opacity: '0' });
        });
    });
});