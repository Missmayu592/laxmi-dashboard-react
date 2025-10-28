import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import Login from "../../../../../shared/pages/auth/login/Login";
import MainContext from "../../../../../contexts/MainContext";
import ThemeContext from "../../../../../contexts/ThemeContext";
import { fetchApi } from "../../../../../shared/services/http/HttpMethod";
 
jest.mock("../../../../../shared/services/http/HttpMethod", () => ({
    fetchApi: jest.fn(),
}));
 
describe("Login Component", () => {
    const renderComponent = () => {
        return render(
            <ThemeContext>
                <MainContext>
                    <HashRouter>
                        <Login />
                    </HashRouter>
                </MainContext>
            </ThemeContext>
        );
    };
 
    test("renders Login component without crashing", () => {
        renderComponent();
        // expect(screen.getByTestId("genaiImg")).toBeInTheDocument();
        expect(screen.getByTestId("genaiImg1")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Enter your Username")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    });
 
    test("handles username input validation", () => {
        renderComponent();
 
        const usernameInput = screen.getByPlaceholderText("Enter your Username");
        fireEvent.change(usernameInput, { target: { value: "" } });
        fireEvent.keyUp(usernameInput, { key: "Enter", code: "Enter" });
 
        expect(screen.getByText("User name is required")).toBeInTheDocument();
    });
 
    test("handles password input validation", () => {
        renderComponent();
 
        const passwordInput = screen.getByPlaceholderText("Enter your password");
        fireEvent.change(passwordInput, { target: { value: "" } });
        fireEvent.keyUp(passwordInput, { key: "Enter", code: "Enter" });
 
        expect(screen.getByText("Password is required")).toBeInTheDocument();
    });
 
    test("toggles show/hide password", () => {
        renderComponent();
 
        const eyeIcon = screen.getByTestId("eye");
        const passwordInput = screen.getByPlaceholderText("Enter your password");
 
        // Initially password is hidden
        expect(passwordInput).toHaveAttribute("type", "password");
 
        fireEvent.click(eyeIcon);
        expect(passwordInput).toHaveAttribute("type", "text");
 
        fireEvent.click(eyeIcon);
        expect(passwordInput).toHaveAttribute("type", "password");
    });
 
    test("displays error message on login failure", async () => {
        fetchApi.mockResolvedValueOnce({ status: false });
 
        renderComponent();
 
        const usernameInput = screen.getByPlaceholderText("Enter your Username");
        const passwordInput = screen.getByPlaceholderText("Enter your password");
        const unknownFieldInput = screen.getByPlaceholderText("Some unknown field");
 
        const loginButton = screen.getByTestId("handleLogin");
 
        fireEvent.change(usernameInput, { target: { value: "testuser" } });
        fireEvent.change(passwordInput, { target: { value: "testpass" } });
 
        fireEvent.change(unknownFieldInput, { target: { value: "hello" } });
 
        fireEvent.click(loginButton);
 
        await waitFor(() => {
            expect(screen.getByText("Failed to login.")).toBeInTheDocument();
 
        });
 
        const okButton = screen.getByText("OK");
        fireEvent.click(okButton);
    });
 
    test("displays error message on login failure2", async () => {
        const mockError = new Error('Network Error');
        fetchApi.mockRejectedValueOnce(mockError);
 
        renderComponent();
 
        const usernameInput = screen.getByPlaceholderText("Enter your Username");
        const passwordInput = screen.getByPlaceholderText("Enter your password");
        const loginButton = screen.getByTestId("handleLogin");
 
        fireEvent.change(usernameInput, { target: { value: "testuser" } });
        fireEvent.change(passwordInput, { target: { value: "testpass" } });
        fireEvent.click(loginButton);
 
        await waitFor(() => {
            expect(screen.getByText("Failed to login.")).toBeInTheDocument();
        });
    });
 
    test("navigates on successful login", async () => {
        const mockNavigate = jest.fn();
        jest.spyOn(require("react-router-dom"), "useNavigate").mockImplementation(() => mockNavigate);
 
        fetchApi.mockResolvedValueOnce({
            status: true,
            access: "fakeToken",
            user_name: "testuser",
            role: "admin",
        });
 
        renderComponent();
 
        const usernameInput = screen.getByPlaceholderText("Enter your Username");
        const passwordInput = screen.getByPlaceholderText("Enter your password");
        const loginButton = screen.getByTestId("handleLogin");
 
        fireEvent.change(usernameInput, { target: { value: "testuser" } });
        fireEvent.change(passwordInput, { target: { value: "testpass" } });
        fireEvent.click(loginButton);
 
        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith("/landing-page");
        });
    });
});