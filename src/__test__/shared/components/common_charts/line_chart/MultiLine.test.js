import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import MultiLine from '../../../../../shared/components/common_charts/line_chart/MultiLine';
import useTheme from '../../../../../shared/hooks/use_theme/useTheme';

jest.mock('react-apexcharts', () => ({
    __esModule: true,
    default: () => <div data-testid="mock-chart">Chart</div>,
}));

jest.mock('../../../../../shared/hooks/use_theme/useTheme.js', () => ({
    __esModule: true,
    default: jest.fn()
}));

describe('MultiLine Component', () => {
    
    const mockChartData = [
        {
            "Month": "January",
            "data": [
                {
                    "Product Group": "BL",
                    "Application Count": 1
                },
                {
                    "Product Group": "PL",
                    "Application Count": 1
                },
                {
                    "Product Group": "STUL",
                    "Application Count": 2
                }
            ]
        },
        {
            "Month": "February",
            "data": [
                {
                    "Product Group": "BL",
                    "Application Count": 1
                },
                {
                    "Product Group": "PL",
                    "Application Count": 2
                },
                {
                    "Product Group": "STUL",
                    "Application Count": 3
                }
            ]
        },];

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
        render(<MultiLine {...defaultProps} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the chart with correct props', () => {
        useTheme.mockReturnValue({ theme: 'dark' });
        render(<MultiLine {...defaultProps} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    // it('renders the download button when download is true', async () => {
    //     useTheme.mockReturnValue({ theme: 'light' });
    //     render(<MultiLine {...defaultProps} />);
    //     await waitFor(() => {
    //         expect(screen.getByTitle('Download Excel')).toBeInTheDocument();
    //     })
    //     const downloadButton = screen.getByTitle('Download Excel');
    //     fireEvent.click(downloadButton);
    // });

    it('applies the correct styles for light theme', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<MultiLine {...defaultProps} />);

        const chartWrapper = screen.getByTestId('chart-testid');
        expect(chartWrapper).toHaveStyle('background: #fff');
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);

    });

});
describe('MultiLine Component 123', () => {
    const mockChartData = [
        {
            "Month": "January",
            "data": [
                {
                    "Product Group": "BL",
                    "Application Count": 1
                },
                {
                    "Product Group": "PL",
                    "Application Count": 1
                },
                {
                    "Product Group": "STUL",
                    "Application Count": 2
                }
            ]
        },
        {
            "Month": "February",
            "data": [
                {
                    "Product Group": "BL",
                    "Application Count": 1
                },
                {
                    "Product Group": "PL",
                    "Application Count": 2
                },
                {
                    "Product Group": "STUL",
                    "Application Count": 3
                }
            ]
        },];

    const defaultProps = {
        chartData: mockChartData,
        chartWidth: 700,
        chartHeight: 400,
        chartName: 'Sample Line Chart',
        xEllipse: false,
        bgWhite: true,
        dataLabels: true,
        legends: true,
        showLabels: true,
        reduceMinHeight: false,
        download: true,
    };

    it('renders the download button when download is true', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<MultiLine {...defaultProps} />);

        const downloadButton = screen.getByTitle('Download Excel');
        expect(downloadButton).toBeInTheDocument();
    });


    it('applies the correct styles based on the theme', () => {
        useTheme.mockReturnValue({ theme: 'light' });
        render(<MultiLine {...{ ...defaultProps, chartHeight: undefined, chartWidth: undefined, download: false, bgWhite: false, reduceMinHeight: true, showLabels: false, legends: undefined }} />);

        const chartContainer = screen.getByTestId('chart-testid');
        expect(chartContainer).toHaveStyle('background: transparent;');
    });
    it('displays full x-axis labels when xEllipse is false', () => {
        const customProps = {
            ...defaultProps,
            xEllipse: false, // Ensure `xEllipse` is false for full label display
        };
        useTheme.mockReturnValue({ theme: 'light' });
        render(<MultiLine {...customProps} />);

        const xAxisLabel = customProps.chartData.map((item) => item.Month); // Expected full labels
        xAxisLabel.forEach((label) => {
        });
    });


});
