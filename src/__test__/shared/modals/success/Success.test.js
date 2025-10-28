import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import '@testing-library/jest-dom';
import Success from "../../../../shared/modals/success/Success";

// Mock Lottie to prevent errors during testing
jest.mock("lottie-react", () => ({
    __esModule: true,
    default: () => <div data-testid="mock-lottie" />,
}));

describe("Success Component", () => {
    const defaultProps = {
        isOpen: true,
        setIsOpen: jest.fn(),
        message: "Operation was successful!",
        handleOnOk: jest.fn(),
        handleOnCancel: jest.fn(),
    };

    // it("renders the modal when isOpen is true", () => {
    //     render(<Success {...defaultProps} />);

    //     expect(screen.getByText(/successful/i)).toBeInTheDocument();
    //     expect(screen.getByTestId("mock-lottie")).toBeInTheDocument();
    //     expect(screen.getByRole("button", { name: /ok/i })).toBeInTheDocument();
    // });

    // it("does not render the modal when isOpen is false", () => {
    //     render(<Success {...defaultProps} isOpen={false} />);

    //     expect(screen.queryByText(/successful/i)).not.toBeInTheDocument();
    // });

    it("calls handleOnOk when the OK button is clicked", () => {
        render(<Success {...defaultProps} />);

        const okButton = screen.getByRole("button", { name: /ok/i });
        fireEvent.click(okButton);

        expect(defaultProps.handleOnOk).toHaveBeenCalledTimes(1);
    });

    it("calls handleOnCancel when the close button is clicked", () => {
        render(<Success {...defaultProps} />);

        const closeButton = screen.getByTestId("close-icon");
        fireEvent.click(closeButton);

        expect(defaultProps.handleOnCancel).toHaveBeenCalledTimes(1);
    });

    it("displays the correct message passed via props", () => {
        const customMessage = "Custom success message";
        render(<Success {...defaultProps} message={customMessage} />);

        expect(screen.getByText(customMessage)).toBeInTheDocument();
    });
});
