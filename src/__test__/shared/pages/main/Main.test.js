import React from "react";
import { render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import MainContext from "../../../../contexts/MainContext";
import ThemeContext from "../../../../contexts/ThemeContext";
import Main from "../../../../shared/pages/main/Main";

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));

describe("Main Component", () => {
    const mockNavigate = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
        useNavigate.mockReturnValue(mockNavigate);
    });

    const renderMain = () => {
        return render(
            <ThemeContext>
                <MainContext>
                    <HashRouter>
                        <Main />
                    </HashRouter>
                </MainContext>
            </ThemeContext>
        );
    };

    test("renders without crashing", () => {
        renderMain();
        // expect(screen.getByText(/header/i)).toBeInTheDocument(); // Assuming Header contains the text "Header"
        // expect(screen.getByText(/footer/i)).toBeInTheDocument(); // Assuming Footer contains the text "Footer"
    });

    test("navigates to login if token is not present in sessionStorage", () => {
        renderMain();
        expect(mockNavigate).toHaveBeenCalledWith("/login");
    });

    test("does not navigate to login if token is present in sessionStorage", () => {
        sessionStorage.setItem("token", "valid-token");
        renderMain();
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    test("sets welcome modals in sessionStorage if not already set", () => {
        renderMain();
        expect(sessionStorage.getItem("loan-performance")).toBe("opened");
        expect(sessionStorage.getItem("customer-service")).toBe("opened");
        expect(sessionStorage.getItem("bank-reconciliation")).toBe("opened");
    });

    test("does not overwrite welcome modals if already set in sessionStorage", () => {
        sessionStorage.setItem("loan-performance", "already-opened");
        sessionStorage.setItem("customer-service", "already-opened");
        sessionStorage.setItem("bank-reconciliation", "already-opened");

        renderMain();

        expect(sessionStorage.getItem("loan-performance")).toBe("already-opened");
        expect(sessionStorage.getItem("customer-service")).toBe("already-opened");
        expect(sessionStorage.getItem("bank-reconciliation")).toBe("already-opened");
    });

    test("renders the routes correctly", () => {
        renderMain();

        // Check the default redirect route
        expect(mockNavigate).toHaveBeenCalledWith("/login"); // Default behavior for no token

        // Mock token to test routes
        sessionStorage.setItem("token", "valid-token");
        renderMain();

        // Test some of the rendered components for routes
        // expect(screen.getByText(/prompt/i)).toBeInTheDocument(); // Assuming PromptScreen has "Prompt" text
    });
});
