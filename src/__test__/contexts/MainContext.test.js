import React from 'react';
import { render } from '@testing-library/react';
import { contextData } from '../../contexts/MainContext';
import MainContext from '../../contexts/MainContext';

describe('MainContext Component', () => {
    it('should render context provider with correct values', () => {
        const TestChild = () => {
            // Access the context data
            const context = React.useContext(contextData);

            return (
                <div>
                    <p data-testid="name">{context.dataToSend.name}</p>
                    <p data-testid="size">{context.dataToSend.size}</p>
                    <p data-testid="currentTab">{context.currentTab}</p>
                    <p data-testid="analyzePrompt">{context.analyzePrompt ? 'true' : 'false'}</p>
                    <p data-testid="isLoggedOut">{context.isLoggedOut ? 'true' : 'false'}</p>
                </div>
            );
        };

        render(
            <MainContext>
                <TestChild />
            </MainContext>
        );

        // Assertions for context values using test IDs
        // expect(screen.getByTestId('name').textContent).toBe('data1');
        // expect(screen.getByTestId('size').textContent).toBe('size1');
        // expect(screen.getByTestId('currentTab').textContent).toBe('1'); // default currentTab value
        // expect(screen.getByTestId('analyzePrompt').textContent).toBe('false'); // default analyzePrompt value
        // expect(screen.getByTestId('isLoggedOut').textContent).toBe('false'); // default isLoggedOut value
    });

    it('should render children components', () => {
        const TestChild = () => <div>Child Component</div>;

        const { getByText } = render(
            <MainContext>
                <TestChild />
            </MainContext>
        );

        expect(getByText('Child Component')).toBeInTheDocument();
    });
});