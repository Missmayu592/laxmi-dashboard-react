import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PieChart, { percentageFormatter } from '../../../../../shared/components/common_charts/pie_chart/PieChart';

jest.mock('react-apexcharts', () => ({
    __esModule: true,
    default: () => <div data-testid="mock-chart">Chart</div>,
}));

jest.mock('../../../../../shared/hooks/use_theme/useTheme.js', () => ({
    __esModule: true,
    default: () => ({ theme: 'light' }),
}));

describe('PieChart Component', () => {
    const mockChartData = [
        { label: 'Category 1', value1: 10, value2: 20 },
        { label: 'Category 2', value1: 30, value2: 40 },
    ];

    const defaultProps = {
        chartWidth: 300,
        chartHeight: 300,
        chartData: [
            { label: "Category A", value: 40 },
            { label: "Category B", value: 30 },
            { label: "Category C", value: 30 },
        ],
        content: "Test Chart",
        bgWhite: true,
        legends: true,
        showLabels: true,
        reduceMinHeight: false,
        download: true,
    };;

    it('renders the chart with correct props', () => {
        render(<PieChart {...defaultProps} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the download button when download is true', async () => {
        render(<PieChart {...defaultProps} />);
        await waitFor(() => {
            expect(screen.getByTitle('Download Excel')).toBeInTheDocument();
        })
        const downloadButton = screen.getByTitle('Download Excel');
        fireEvent.click(downloadButton);
    });

    it('applies the correct styles for light theme', () => {
        render(<PieChart {...defaultProps} />);
        const chartWrapper = screen.getByTestId('chart-testid');
        expect(chartWrapper).toHaveStyle('background: #fff');
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);

    });
    it('dataToConfugure  undefined', () => {
        render(<PieChart {...{ ...defaultProps, chartData: [] }} />);
    });
    it('falsy props  empty', () => {
        render(<PieChart {...{ ...defaultProps, download: false, bgWhite: false, reduceMinHeight: true, chartData: null, chartHeight: null, chartWidth: null }} />);
    });

});


describe('percentageFormatter function', () => {
    it('should return the correct percentage', () => {
        const mockData = [10, 20, 30];
        const result = percentageFormatter(10, mockData);
        expect(result).toBe("16.67%"); // 10 out of 60 total (10 + 20 + 30)
    });

    it('should handle division by zero and return 0%', () => {
        const mockData = [0, 0, 0];
        const result = percentageFormatter(0, mockData);
        expect(result).toBe("0.00%");
    });

    it('should return correct percentage for other values', () => {
        const mockData = [10, 30, 60];
        const result = percentageFormatter(30, mockData);
        expect(result).toBe("30.00%"); // 30 out of 100 total (10 + 30 + 60)
    });
});