import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Activity, { currentBackPath } from '../../../features/activity/Activity';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mock useNavigate from react-router-dom
const mockNavigate = jest.fn();

// 👇 Mock useNavigate

jest.mock('react-router-dom', () => {
  const original = jest.requireActual('react-router-dom');
  return {
    ...original,
    useNavigate: () => mockNavigate,
  };
});

// Render component inside MemoryRouter
const renderWithRouter = (route = '/main/loan-performance/Activity/') => {
  window.history.pushState({}, 'Test page', route);
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="*" element={<Activity />} />
      </Routes>
    </MemoryRouter>
  );
};

describe('Activity Component', () => {
  beforeEach(() => {
    sessionStorage.clear();
    mockNavigate.mockClear();
  });


//   it('renders static content', () => {
//     renderWithRouter();
//     expect(screen.getByRole('heading', { name: 'Activity' })).toBeInTheDocument();
//     expect(screen.getByText('activity')).toBeInTheDocument();
//     expect(screen.getByText(/Activity\s*> Users/i)).toBeInTheDocument();
//   });

//   it('navigates to loan-performance when tabId is 1', () => {
//     sessionStorage.setItem('tabId', '1');
//     renderWithRouter();
//     fireEvent.click(screen.getByText(/Activity\s*> Users/i));
//     expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/loan-performance');
//   });

//   it('navigates to customer-service when tabId is 2', () => {
//     sessionStorage.setItem('tabId', '2');
//     renderWithRouter();
//     fireEvent.click(screen.getByText(/Activity\s*> Users/i));
//     expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/customer-service');
//   });

//   it('navigates to bank-reconciliation when tabId is 3', () => {
//     sessionStorage.setItem('tabId', '3');
//     renderWithRouter();
//     fireEvent.click(screen.getByText(/Activity\s*> Users/i));
//     expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/bank-reconciliation');
//   });

//   it('does not navigate if tabId is invalid or missing', () => {
//     sessionStorage.setItem('tabId', '999');
//     renderWithRouter();
//     fireEvent.click(screen.getByText(/Activity\s*> Users/i));
//     expect(mockNavigate).toHaveBeenCalledWith(undefined);

//     sessionStorage.removeItem('tabId');
//     fireEvent.click(screen.getByText(/Activity\s*> Users/i));
//     expect(mockNavigate).toHaveBeenCalledWith(undefined);
//   });

  it('currentBackPath returns correct values', () => {
    sessionStorage.setItem('tabId', '1');
    expect(currentBackPath()).toBe('/main/prompt/loan-performance');

    sessionStorage.setItem('tabId', '2');
    expect(currentBackPath()).toBe('/main/prompt/customer-service');

    sessionStorage.setItem('tabId', '3');
    expect(currentBackPath()).toBe('/main/prompt/bank-reconciliation');

    sessionStorage.setItem('tabId', '0');
    expect(currentBackPath()).toBeUndefined();

    sessionStorage.removeItem('tabId');
    expect(currentBackPath()).toBeUndefined();
  });
});

