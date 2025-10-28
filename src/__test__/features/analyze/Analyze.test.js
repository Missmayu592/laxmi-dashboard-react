import React from 'react';
import { render, screen } from '@testing-library/react';
import { HashRouter, MemoryRouter, useLocation } from 'react-router-dom';
import MainContext, { contextData } from '../../../contexts/MainContext';
import Analyze, { currentBackPath } from '../../../features/analyze/Analyze';

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useLocation: jest.fn(),
}));

describe('Analyze Component', () => {
    beforeAll(() => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
    });
    const mockAnalyzeData = {
        analyzeTab1: [
            {
                question: 'Test Question 1',
                responseJson: 'Test Response 1',
                queryText: 'SELECT * FROM test_table;',
                query_status: 'Success',
                visualization: 'Bar Chart',
                responseText: 'Final response text 1',
            },
            {
                question: null,
                responseJson: null,
                queryText: null,
                query_status: 'Success',
                visualization: 'Bar Chart',
                responseText: 'Final response text 1',
            },
        ],
    };

    const renderComponent = (path) => {
        useLocation.mockReturnValue({ pathname: path });
        return render(
            <contextData.Provider value={{ analyzeData: mockAnalyzeData }}>
                <HashRouter>
                    <Analyze />
                </HashRouter>
            </contextData.Provider >
        )
    };
    test('renders correctly with data sdf', () => {
        renderComponent('/main/loan-performance/Analyze/');

        expect(screen.getByText('Test Question 1')).toBeInTheDocument();
        expect(screen.getByText('Test Response 1')).toBeInTheDocument();
        expect(screen.getByText('SELECT * FROM test_table;')).toBeInTheDocument();
    });

    test('renders correctly with data', () => {
        renderComponent('/main/loan-performance/Analyze/');

        expect(screen.getByText('Test Question 1')).toBeInTheDocument();
        expect(screen.getByText('Test Response 1')).toBeInTheDocument();
        expect(screen.getByText('SELECT * FROM test_table;')).toBeInTheDocument();
    });

    test('renders no data message when no data available', () => {
        render(
            <contextData.Provider value={{ analyzeData: {} }}>
                <HashRouter>
                    <Analyze />
                </HashRouter>
            </contextData.Provider >
        );

        expect(screen.getByText('No data to display.')).toBeInTheDocument();
    });




    // test('sets lastResponse id for the last item', () => {
    //     renderComponent('/main/loan-performance/Analyze/');
    //     const lastResponseElement = screen.getByText('Final response text 1').closest('div');
    //     expect(lastResponseElement).toHaveAttribute('id', 'lastResponse');
    // });



    // test('renders fallback text when question, responseJson, or queryText are missing', () => {
    //     const mockDataWithMissingFields = {
    //         analyzeTab1: [
    //             {
    //                 responseJson: null, // responseJson is null
    //                 queryText: undefined, // queryText is undefined
    //                 responseText: 'Response without question',
    //             },
    //         ],
    //     };

    //     render(
    //         <contextData.Provider value={{ analyzeData: mockDataWithMissingFields }}>
    //             <HashRouter>
    //                 <Analyze />
    //             </HashRouter>
    //         </contextData.Provider>
    //     );

    //     expect(screen.getByText('No response available.')).toBeInTheDocument();
    //     expect(screen.getByText('No query provided.')).toBeInTheDocument();
    // });
});


describe('currentBackPath', () => {
    // Store original sessionStorage to restore later
    const originalSessionStorage = window.sessionStorage;

    beforeEach(() => {
        // Mock sessionStorage
        Object.defineProperty(window, 'sessionStorage', {
            value: {
                getItem: jest.fn(),
            },
            writable: true
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
        // Restore original sessionStorage
        window.sessionStorage = originalSessionStorage;
    });

    it('should return loan performance path for tabId 1', () => {
        window.sessionStorage.getItem.mockReturnValue("1");
        expect(currentBackPath()).toBe("/main/prompt/loan-performance");
        expect(sessionStorage.getItem).toHaveBeenCalledWith("tabId");
    });

    it('should return customer service path for tabId 2', () => {
        window.sessionStorage.getItem.mockReturnValue("2");
        expect(currentBackPath()).toBe("/main/prompt/customer-service");
        expect(sessionStorage.getItem).toHaveBeenCalledWith("tabId");
    });

    it('should return bank reconciliation path for tabId 3', () => {
        window.sessionStorage.getItem.mockReturnValue("3");
        expect(currentBackPath()).toBe("/main/prompt/bank-reconciliation");
        expect(sessionStorage.getItem).toHaveBeenCalledWith("tabId");
    });

    it('should return undefined for invalid tabId (4)', () => {
        window.sessionStorage.getItem.mockReturnValue("4");
        expect(currentBackPath()).toBeUndefined();
    });

    it('should return undefined for non-numeric tabId', () => {
        window.sessionStorage.getItem.mockReturnValue("abc");
        expect(currentBackPath()).toBeUndefined();
    });

    it('should return undefined when tabId is null', () => {
        window.sessionStorage.getItem.mockReturnValue(null);
        expect(currentBackPath()).toBeUndefined();
    });

    it('should return undefined when tabId is not set', () => {
        window.sessionStorage.getItem.mockReturnValue(undefined);
        expect(currentBackPath()).toBeUndefined();
    });
});