import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import '@testing-library/jest-dom';
import Fail from "../../../../shared/modals/fail/Fail";

// Mock Lottie to prevent errors during testing
jest.mock("lottie-react", () => ({
    __esModule: true,
    default: () => <div data-testid="mock-lottie" />,
}));

describe("Fail Component", () => {
    const defaultProps = {
        isOpen: true,
        setIsOpen: jest.fn(),
        message: "An error occurred!",
        handleOnOk: jest.fn(),
        handleOnCancel: jest.fn(),
    };

    it("renders the modal when isOpen is true", () => {
        render(<Fail {...defaultProps} />);

        expect(screen.getByText(/an error occurred!/i)).toBeInTheDocument();
        expect(screen.getByTestId("mock-lottie")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /ok/i })).toBeInTheDocument();
    });




    it("does not render the modal when isOpen is false", () => {
        render(<Fail {...defaultProps} isOpen={false} />);

        expect(screen.queryByText(/an error occurred!/i)).not.toBeInTheDocument();
    });




    it("calls handleOnOk when the OK button is clicked", () => {
        render(<Fail {...defaultProps} />);

        const okButton = screen.getByRole("button", { name: /ok/i });
        fireEvent.click(okButton);

        expect(defaultProps.handleOnOk).toHaveBeenCalledTimes(1);
    });



    it("displays the correct message passed via props", () => {
        const customMessage = "Custom failure message";
        render(<Fail {...defaultProps} message={customMessage} />);

        expect(screen.getByText(customMessage)).toBeInTheDocument();
    });

});
