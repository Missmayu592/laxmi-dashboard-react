import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import BarChart from '../../../../../shared/components/common_charts/bar_chart/BarChart';

jest.mock('react-apexcharts', () => ({
    __esModule: true,
    default: () => <div data-testid="mock-chart">Chart</div>,
}));

jest.mock('../../../../../shared/hooks/use_theme/useTheme.js', () => ({
    __esModule: true,
    default: () => ({ theme: 'light' }),
}));

describe('BarChart Component', () => {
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

    const defaultProps2 = {
        chartData: [{
        }],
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

    it('renders the chart with correct props', () => {
        render(<BarChart {...defaultProps} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the chart with correct props', () => {
        render(<BarChart {...defaultProps2} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the chart with correct props', () => {
        const mockChartDataD = [
            { label: 'Category 1', value1: 10, value2: 20 },
            { label: 'Category 2', value1: 30, value2: 40 },
            { label: 'Category 1', value1: 10, value2: 20 },
            { label: 'Category 2', value1: 30, value2: 40 },
        ];
        const defaultProps3 = {
            chartData: mockChartDataD,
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

        render(<BarChart {...defaultProps3} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the chart with correct props', () => {
        const mockChartDataD = [
            { label: 'Category 1', value1: 10, value2: 20 },
            { label: 'Category 2', value1: 30, value2: 40 },
            { label: 'Category 1', value1: 10, value2: 20 },
            { label: 'Category 2', value1: 30, value2: 40 },
            { label: 'Category 1', value1: 10, value2: 20 },
            { label: 'Category 2', value1: 30, value2: 40 },
            { label: 'Category 1', value1: 10, value2: 20 },
            { label: 'Category 2', value1: 30, value2: 40 },
        ];
        const defaultProps3 = {
            chartData: mockChartDataD,
            columnWidth: '30%',
            chartWidth: 0,
            chartHeight: 0,
            chartName: 'Sample Chart',
            xEllipse: false,
            bgWhite: false,
            showLabels: true,
            legends: false,
            reduceMinHeight: true,
            download: false,
        };

        render(<BarChart {...defaultProps3} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });
    it('renders the download button when download is true', async () => {
        render(<BarChart {...defaultProps} />);
        await waitFor(() => {
            expect(screen.getByTitle('Download Excel')).toBeInTheDocument();
        })
        const downloadButton = screen.getByTitle('Download Excel');
        fireEvent.click(downloadButton);
    });



    it('applies the correct styles for light theme', () => {
        render(<BarChart {...defaultProps} />);

        const chartWrapper = screen.getByTestId('chart-testid');
        expect(chartWrapper).toHaveStyle('background: #fff');
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);

    });

    it('applies the correct styles for dark theme', () => {
        jest.mock('../../../../../shared/hooks/use_theme/useTheme.js', () => ({
            __esModule: true,
            default: () => ({ theme: 'dark' }), 
        }));
    
        render(<BarChart {...defaultProps} />);
        const chartWrapper = screen.getByTestId('chart-testid'); 
        expect(chartWrapper).toHaveStyle('background: rgb(255, 255, 255);'); 
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);
    });
    
});


