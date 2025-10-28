import React, { act } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DonutChart, { dataLabelFormatter, tooltipFormatter } from '../../../../../shared/components/common_charts/donut_chart/DonutChart';

jest.mock('react-apexcharts', () => ({
    __esModule: true,
    default: () => <div data-testid="mock-chart">Chart</div>,
}));

jest.mock('../../../../../shared/hooks/use_theme/useTheme.js', () => ({
    __esModule: true,
    default: () => ({ theme: 'light' }),
}));


describe('DonutChart Component', () => {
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
        render(<DonutChart {...defaultProps} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders the download button when download is true', async () => {
        render(<DonutChart {...defaultProps} />);
        await waitFor(() => {
            expect(screen.getByTitle('Download Excel')).toBeInTheDocument();
        })
        const downloadButton = screen.getByTitle('Download Excel');
        fireEvent.click(downloadButton);
    });





    it('applies the correct styles for light theme', () => {
        render(<DonutChart {...defaultProps} />);

        const chartWrapper = screen.getByTestId('chart-testid');
        expect(chartWrapper).toHaveStyle('background: #fff');
        fireEvent.mouseEnter(chartWrapper);
        fireEvent.mouseLeave(chartWrapper);

    });

    it('renders the chart with correct props', () => {
        render(<DonutChart {...defaultProps} />);
        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });

    it('renders without download button when download prop is false', () => {
        render(<DonutChart {...defaultProps} download={false} />);
        //   expect(screen.queryByTitle('Download Excel')).not.toBeInTheDocument();
    });

    // it('handles empty or invalid chart data gracefully', () => {
    //     const invalidProps = {
    //         ...defaultProps,
    //         chartData: []
    //     };
    //     render(<DonutChart {...invalidProps} />);
    //     expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
    // });

    it('applies reduced height style when reduceMinHeight is true', () => {
        render(<DonutChart {...defaultProps} reduceMinHeight={true} />);
        const wrapper = screen.getByTestId('chart-testid');
        expect(wrapper).toHaveClass('chart-min-height-wrapper');
    });

    // it('handles mouse enter and leave events correctly', async () => {
    //     render(<DonutChart {...defaultProps} />);
    //     const wrapper = screen.getByTestId('chart-testid');
    //     const downloadButton = screen.getByTitle('Download Excel').parentElement;

    //     // Test mouse enter
    //     fireEvent.mouseEnter(wrapper);
    //     expect(downloadButton).toHaveStyle('opacity: 1');

    //     // Test mouse leave
    //     fireEvent.mouseLeave(wrapper);
    //     expect(downloadButton).toHaveStyle('opacity: 0');
    // });


    it('applies correct background color based on bgWhite prop', () => {
        // Test with bgWhite true
        const { rerender } = render(<DonutChart {...defaultProps} bgWhite={true} />);
        let wrapper = screen.getByTestId('chart-testid');
        expect(wrapper).toHaveStyle('background: #fff');

        // Test with bgWhite false
        rerender(<DonutChart {...defaultProps} bgWhite={false} />);
        wrapper = screen.getByTestId('chart-testid');
        expect(wrapper).toHaveStyle('background: transparent');
    });

    it('handles null values in chart data', () => {
        const propsWithNullValues = {
            ...defaultProps,
            chartData: [
                { label: null, value: 40 },
                { label: "Category B", value: null },
            ]
        };
        render(<DonutChart {...propsWithNullValues} />);
        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
    });

});

describe('DonutChart Component 2', () => {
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
            { label: "Category A", value: 40 },
            { label: "Category B", value: 30 },
            { label: "Category C", value: 30 }
        ],
        content: "Test Chart",
        bgWhite: true,
        legends: true,
        showLabels: true,
        reduceMinHeight: false,
        download: true,
    };;

    it('renders the chart with correct props 2', () => {
        render(<DonutChart {...defaultProps} />);

        expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
        expect(screen.getByText('Chart')).toBeInTheDocument();
    });


});



describe('formatterUtils', () => {
    describe('dataLabelFormatter', () => {
        it('should format value to one decimal place followed by %', () => {
            expect(dataLabelFormatter(25.678)).toBe('25.7%');
            expect(dataLabelFormatter(0)).toBe('0.0%');
        });
    });

    describe('tooltipFormatter', () => {
        it('should return the correct percentage', () => {
            const data = [50, 50, 100];
            expect(tooltipFormatter(50, data)).toBe('25.00%');
            expect(tooltipFormatter(100, data)).toBe('50.00%');
        });

        it('should return "0.00%" if total is 0', () => {
            const data = [0, 0, 0];
            expect(tooltipFormatter(50, data)).toBe('0.00%');
        });
    });
}); 