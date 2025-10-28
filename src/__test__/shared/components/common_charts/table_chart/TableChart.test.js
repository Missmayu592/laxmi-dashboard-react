import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TableChart from '../../../../../shared/components/common_charts/table_chart/TableChart';
import * as XLSX from 'xlsx';

jest.mock('xlsx', () => ({
    utils: {
        json_to_sheet: jest.fn(() => ({})),
        book_new: jest.fn(() => ({})),
        book_append_sheet: jest.fn(),
    },
    writeFile: jest.fn(),
}));
jest.mock('xlsx', () => ({
    utils: {
        json_to_sheet: jest.fn(() => ({ mockSheet: true })),
        book_new: jest.fn(() => ({ mockBook: true })),
        book_append_sheet: jest.fn(),
    },
    writeFile: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));
describe('TableChart Component', () => {
    const mockData = [
        { Name: 'John', Age: 25, Location: 'New York' },
        { Name: 'Jane', Age: 30, Location: 'London' },
        { Name: 'Alice', Age: 28, Location: 'Paris' },
        { Name: 'Bob', Age: 35, Location: 'Berlin' },
        { Name: 'Eve', Age: 22, Location: 'Tokyo' },
    ];

    const defaultProps = {
        chartData: mockData,
        chartDescription: 'Test Chart',
    };

    it('renders table with correct headers and data', () => {
        render(<TableChart {...defaultProps} />);
        // Check column headers
        expect(screen.getByText('Name')).toBeInTheDocument();
        expect(screen.getByText('Age')).toBeInTheDocument();
        expect(screen.getByText('Location')).toBeInTheDocument();

        // Check data rows
        expect(screen.getByText('John')).toBeInTheDocument();
        expect(screen.getByText('25')).toBeInTheDocument();
        expect(screen.getByText('New York')).toBeInTheDocument();
    });

    it('displays "No data available" when chartData is empty', () => {
        render(<TableChart chartData={[]} />);
        expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    it('renders paginated data correctly', () => {
        const paginatedData = Array.from({ length: 25 }, (_, index) => ({
            Name: `Person ${index + 1}`,
            Age: 20 + index,
            Location: `City ${index + 1}`,
        }));

        render(<TableChart chartData={paginatedData} />);

        // Check the first page
        expect(screen.getByText('Person 1')).toBeInTheDocument();
        expect(screen.getByText('Person 10')).toBeInTheDocument();
        expect(screen.queryByText('Person 11')).not.toBeInTheDocument();

        // Navigate to the next page
        fireEvent.click(screen.getByTitle('Next Page'));
        expect(screen.getByText('Person 11')).toBeInTheDocument();
        expect(screen.getByText('Person 20')).toBeInTheDocument();
    });
    it('firstPage Clicked', async () => {
        const paginatedData = Array.from({ length: 25 }, (_, index) => ({
            Name: `Person ${index + 1}`,
            Age: 20 + index,
            Location: `City ${index + 1}`,
        }));

        render(<TableChart chartData={paginatedData} />);
    });

    it('disables pagination buttons correctly', () => {
        render(<TableChart {...{ ...defaultProps, chartDescription: undefined }} />);

        // First and Previous buttons should be disabled on the first page
        expect(screen.getByTitle('First Page')).toBeDisabled();
        expect(screen.getByTitle('Previous Page')).toBeDisabled();

        // Navigate to the last page
        fireEvent.click(screen.getByTitle('Last Page'));
        expect(screen.getByTitle('Next Page')).toBeDisabled();
        expect(screen.getByTitle('Last Page')).toBeDisabled();
    });

    it('handles empty data gracefully during download', () => {
        render(<TableChart chartData={[]} chartDescription="Empty Chart" />);
        expect(screen.queryByTitle('Download Excel')).not.toBeInTheDocument()
    });
    it('handles downloading data as an Excel file', () => {
        render(<TableChart {...defaultProps} />);
    });
    it('renders rows with alternating styles', () => {
        render(<TableChart {...defaultProps} />);
        const rows = screen.getAllByRole('row').slice(1); // Exclude the header row

        rows.forEach((row, index) => {
            let className = index % 2 === 0 ? 'even' : 'odd';
            expect(row).toHaveClass(className);
        });
    });
});


describe("click functionalities", () => {
    const mockData = [
        { Name: 'John', Age: 25, Location: 'New York', Action: true },
        { Name: 'Jane', Age: 30, Location: 'London', Action: true },
        { Name: 'Alice', Age: 28, Location: 'Paris', Action: true },
        { Name: 'Bob', Age: 35, Location: 'Berlin', Action: true },
        { Name: 'Eve', Age: 22, Location: 'Tokyo', Action: true },
    ];

    const defaultProps = {
        chartData: mockData,
        chartDescription: 'Test Chart',
    };

    it('clcking pagination buttons correctly', () => {
        const paginatedData = Array.from({ length: 100 }, (_, index) => ({
            Name: `Person ${index + 1}`,
            Age: 20 + index,
            Location: `City ${index + 1}`,
        }));

        render(<TableChart chartData={paginatedData} />);
        // Navigate to the first page
        fireEvent.click(screen.getByTitle('Last Page'));
        fireEvent.click(screen.getByTitle('Previous Page'));
        fireEvent.click(screen.getByTitle('Last Page'));
        fireEvent.click(screen.getByTitle('First Page'));

    });

    it('handles action btn click', () => {
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        render(<TableChart {...defaultProps} downloadOption={true} chartDescription={null} />);
        const actionBtn = screen.getByTestId("action0");
        expect(actionBtn).toBeInTheDocument();
        fireEvent.click(actionBtn);
    });
    it('handles pagination button click', () => {
        const navigate = jest.fn(); // Mock implementation for navigate
        jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
        render(<TableChart {...defaultProps} downloadOption={true} chartDescription={null} />);
        const actionBtn = screen.getByTestId("last-page");
        expect(actionBtn).toBeInTheDocument();
        fireEvent.click(actionBtn);
    });
})