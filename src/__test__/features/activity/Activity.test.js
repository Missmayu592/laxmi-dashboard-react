import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Activity, { currentBackPath } from '../../../features/activity/Activity';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mock useNavigate from react-router-dom
const mockNavigate = jest.fn();

// 👇 Mock react-router-dom (only override useNavigate)
jest.mock('react-router-dom', () => {
  const original = jest.requireActual('react-router-dom');
  return {
    ...original,
    useNavigate: () => mockNavigate,
  };
});

// Helper to render Activity inside a router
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

  it('renders static content', () => {
    renderWithRouter();

    // Heading
    expect(
      screen.getByRole('heading', { name: 'Activity' })
    ).toBeInTheDocument();

    // Body text
    expect(screen.getByText('activity')).toBeInTheDocument();

    // Button text
    expect(
      screen.getByRole('button', { name: /Activity\s*> Users/i })
    ).toBeInTheDocument();
  });

  it('button has expected inline styles', () => {
    renderWithRouter();

    const btn = screen.getByRole('button', { name: /Activity\s*> Users/i });
    expect(btn).toHaveStyle('cursor: pointer');
    expect(btn).toHaveStyle('width: 130px');
    expect(btn).toHaveStyle('color: #9A9A9A');
  });

  it('navigates to /main/prompt/loan-performance when tabId is "1"', () => {
    sessionStorage.setItem('tabId', '1');
    renderWithRouter();

    fireEvent.click(screen.getByRole('button', { name: /Activity\s*> Users/i }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/loan-performance');
  });

  it('navigates to /main/prompt/loan-performance when tabId is "2" (matches current implementation)', () => {
    sessionStorage.setItem('tabId', '2');
    renderWithRouter();

    fireEvent.click(screen.getByRole('button', { name: /Activity\s*> Users/i }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/loan-performance');
  });

  it('navigates to /main/prompt/loan-performance when tabId is "3" (matches current implementation)', () => {
    sessionStorage.setItem('tabId', '3');
    renderWithRouter();

    fireEvent.click(screen.getByRole('button', { name: /Activity\s*> Users/i }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/loan-performance');
  });

  it('navigates with /main/prompt/loan-performance even for unexpected numeric tabId like "999"', () => {
    sessionStorage.setItem('tabId', '999');
    renderWithRouter();

    fireEvent.click(screen.getByRole('button', { name: /Activity\s*> Users/i }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/main/prompt/loan-performance');
  });

  it('navigates with undefined when tabId is missing', () => {
    sessionStorage.removeItem('tabId');
    renderWithRouter();

    fireEvent.click(screen.getByRole('button', { name: /Activity\s*> Users/i }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(undefined);
  });

  it('navigates with undefined when tabId is non-numeric', () => {
    sessionStorage.setItem('tabId', 'abc'); // Number("abc") -> NaN
    renderWithRouter();

    fireEvent.click(screen.getByRole('button', { name: /Activity\s*> Users/i }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(undefined);
  });
});

describe('currentBackPath helper', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('returns /main/prompt/loan-performance for tabId "1"', () => {
    sessionStorage.setItem('tabId', '1');
    expect(currentBackPath()).toBe('/main/prompt/loan-performance');
  });

  it('returns /main/prompt/loan-performance for tabId "2" (current implementation)', () => {
    sessionStorage.setItem('tabId', '2');
    expect(currentBackPath()).toBe('/main/prompt/loan-performance');
  });

  it('returns /main/prompt/loan-performance for tabId "3" (current implementation)', () => {
    sessionStorage.setItem('tabId', '3');
    expect(currentBackPath()).toBe('/main/prompt/loan-performance');
  });

  it('returns /main/prompt/loan-performance for any numeric tabId like "999"', () => {
    sessionStorage.setItem('tabId', '999');
    expect(currentBackPath()).toBe('/main/prompt/loan-performance');
  });

  it('returns undefined when tabId is missing', () => {
    sessionStorage.removeItem('tabId');
    expect(currentBackPath()).toBeUndefined();
  });

  it('returns undefined when tabId is non-numeric', () => {
    sessionStorage.setItem('tabId', 'abc'); // Number("abc") -> NaN → default
    expect(currentBackPath()).toBeUndefined();
  });
});
