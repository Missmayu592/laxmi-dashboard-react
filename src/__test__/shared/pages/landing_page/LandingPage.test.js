import React from "react";
import { screen, fireEvent } from "@testing-library/react";
import { useNavigate } from "react-router-dom";
import ThemeContext from "../../../../contexts/ThemeContext";
import MainContext from "../../../../contexts/MainContext";
import { HashRouter } from "react-router-dom";
import LandingPage, { handleClose, handleOutsideClick, handleProfile, openModal } from "../../../../shared/pages/landing_page/LandingPage";
import { render } from "@testing-library/react";

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));

const testLandingPage = () => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <LandingPage />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

describe("LandingPage Component", () => {
    let mockNavigate;

    beforeEach(() => {
        sessionStorage.clear();
        mockNavigate = jest.fn();
        useNavigate.mockReturnValue(mockNavigate);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test("LandingPage renders without crashing", () => {
        testLandingPage();
    });

    test("switchModule function updates sessionStorage and navigates correctly", () => {
        testLandingPage();

        const loanTab = screen.getByText(/Loan Performance/i);
        fireEvent.click(loanTab);
        expect(sessionStorage.getItem("tabId")).toBe("1");
        expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");

        const customerTab = screen.getByText(/Customer Service/i);
        fireEvent.click(customerTab);
        expect(sessionStorage.getItem("tabId")).toBe("2");
        expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/customer-service");

        const bankTab = screen.getByText(/Bank Reconciliation/i);
        fireEvent.click(bankTab);
        expect(sessionStorage.getItem("tabId")).toBe("3");
        expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/bank-reconciliation");
    });

    test("clicking on each tab triggers navigation with correct arguments", () => {
        testLandingPage();

        fireEvent.click(screen.getByText(/Loan Performance/i));
        expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/loan-performance");

        fireEvent.click(screen.getByText(/Customer Service/i));
        expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/customer-service");

        fireEvent.click(screen.getByText(/Bank Reconciliation/i));
        expect(mockNavigate).toHaveBeenCalledWith("/main/prompt/bank-reconciliation");
    });
});


describe("Profile Handlers", () => {
    let mockSetProfileToggle;
    let mockSetIsOpen;
    let mockSetMessage;
    let mockMenuRef;

    beforeEach(() => {
        mockSetProfileToggle = jest.fn();
        mockSetIsOpen = jest.fn();
        mockSetMessage = jest.fn();
        mockMenuRef = { current: { contains: jest.fn() } };
    });

    test("handleProfile should toggle profile state", () => {
        handleProfile(mockSetProfileToggle, true);
        expect(mockSetProfileToggle).toHaveBeenCalledWith(false);

        handleProfile(mockSetProfileToggle, false);
        expect(mockSetProfileToggle).toHaveBeenCalledWith(true);
    });

    test("openModal should open modal and set message", () => {
        openModal(mockSetIsOpen, mockSetMessage);
        expect(mockSetIsOpen).toHaveBeenCalledWith(true);
        expect(mockSetMessage).toHaveBeenCalledWith("Are you sure you want to Logout?");
    });

    test("handleClose should close modal", () => {
        handleClose(mockSetIsOpen);
        expect(mockSetIsOpen).toHaveBeenCalledWith(false);
    });

    test("handleOutsideClick should close profile toggle if click is outside", () => {
        const mockEvent = { target: "outsideElement" };
        mockMenuRef.current.contains.mockReturnValue(false);

        handleOutsideClick(mockEvent, mockMenuRef, mockSetProfileToggle);
        expect(mockSetProfileToggle).toHaveBeenCalledWith(false);
    });

    test("handleOutsideClick should not close profile toggle if click is inside", () => {
        const mockEvent = { target: "insideElement" };
        mockMenuRef.current.contains.mockReturnValue(true);

        handleOutsideClick(mockEvent, mockMenuRef, mockSetProfileToggle);
        expect(mockSetProfileToggle).not.toHaveBeenCalled();
    });
});