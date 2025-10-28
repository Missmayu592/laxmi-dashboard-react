import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { themeContext } from '../../contexts/ThemeContext';
import ThemeContext from '../../contexts/ThemeContext';

describe('ThemeContext Component', () => {
    it('should provide the default theme and toggle theme correctly', () => {
        // Create a child component to consume context
        const TestChild = () => {
            const { theme, toggleTheme } = React.useContext(themeContext);

            return (
                <div>
                    <p data-testid="theme">{theme}</p>
                    <button data-testid="toggle-button" onClick={toggleTheme}>
                        Toggle Theme
                    </button>
                </div>
            );
        };

        // Render the ThemeContext with the child component
        render(
            <ThemeContext>
                <TestChild />
            </ThemeContext>
        );

        // Assert default theme
        const themeElement = screen.getByTestId('theme');
        expect(themeElement.textContent).toBe('light');

        // Simulate theme toggle
        const toggleButton = screen.getByTestId('toggle-button');
        fireEvent.click(toggleButton);

        // Assert toggled theme
        expect(themeElement.textContent).toBe('dark');

        // Assert document's data-theme attribute is updated
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

        // Simulate another toggle
        fireEvent.click(toggleButton);

        // Assert toggled theme again
        expect(themeElement.textContent).toBe('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('should render children components', () => {
        const TestChild = () => <div>Child Component</div>;

        render(
            <ThemeContext>
                <TestChild />
            </ThemeContext>
        );

        expect(screen.getByText('Child Component')).toBeInTheDocument();
    });
});
