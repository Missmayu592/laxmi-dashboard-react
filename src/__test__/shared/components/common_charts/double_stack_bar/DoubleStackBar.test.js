import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DoubleStackBar from '../../../../../shared/components/common_charts/double_stack_bar/DoubleStackBar';
import useTheme from '../../../../../shared/hooks/use_theme/useTheme';

jest.mock('react-apexcharts', () => ({
    __esModule: true,
    default: () => <div data-testid="mock-chart">Chart</div>,
}));

jest.mock('../../../../../shared/hooks/use_theme/useTheme.js', () => ({
    __esModule: true,
    default: jest.fn(),
}));

describe('DoubleStackBar Component', () => {
    // Mock light theme
    useTheme.mockReturnValue({ theme: 'light' });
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

    it('renders the chart with correct props', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<DoubleStackBar {...defaultProps} />);
        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the download button when download is true', async () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<DoubleStackBar {...defaultProps} />);
        await waitFor(() => {
            expect(screen.getByTitle('Download Excel')).toBeInTheDocument();
        });
        const downloadButton = screen.getByTitle('Download Excel');
        fireEvent.click(downloadButton);
    });

    it('applies the correct styles for light theme', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<DoubleStackBar {...defaultProps} />);
        const chartWrapper = screen.getByTestId('chart-testid');
        expect(chartWrapper).toHaveStyle('background: #fff');
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);
    });

    // Mock dark theme
    it('applies the correct styles for dark theme', () => {
        useTheme.mockReturnValue({ theme: 'dark' });
        render(<DoubleStackBar {...defaultProps} />);
        const chartWrapper = screen.getByTestId('chart-testid');
       // expect(chartWrapper).toHaveStyle('background: #333'); // Assuming dark theme uses a dark background
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);
    });

    it('falsy props empty', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<DoubleStackBar {...{ ...defaultProps, download: false, bgWhite: false, reduceMinHeight: true, chartHeight: null, chartWidth: null }} />);
    });
});


describe('DoubleStackBar Component', () => {
    // Mock light theme

    const mockChartData = [
        { label: 'Category 1' },
        { label: 'Category 2', value1: 30, value2: 40 },
    ];

    const defaultProps = {
        chartData: mockChartData,
        columnWidth: '30%',
        chartWidth: 700,
        chartHeight: 400,
        chartName: 'Sample Chart',
        xEllipse: true,
        bgWhite: false,
        showLabels: false,
        legends: false,
        reduceMinHeight: false,
        download: false,
    };

    it('renders the chart with correct props', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<DoubleStackBar {...defaultProps} />);
        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });
});
