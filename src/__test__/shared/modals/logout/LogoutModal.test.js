import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ReactModal from "react-modal";
import LogoutModal from "../../../../shared/modals/logout/LogoutModal";

describe("LogoutModal Component", () => {
  const mockOnOk = jest.fn();
  const mockOnCancel = jest.fn();

  beforeAll(() => {
    // Avoid ReactModal appElement warnings (optional, since ariaHideApp=false)
    ReactModal.setAppElement(document.createElement("div"));
  });

  const setup = (isOpen = true, message = "Are you sure?") => {
    render(
      <LogoutModal
        isOpen={isOpen}
        setIsOpen={jest.fn()}
        message={message}
        handleOnOk={mockOnOk}
        handleOnCancel={mockOnCancel}
      />
    );
  };

  test("renders logout modal when isOpen = true", () => {
    setup(true);
    expect(screen.getByText("Log Out")).toBeInTheDocument();
    expect(
      screen.getByText("Your AI assistant will be here when you return.")
    ).toBeInTheDocument();
  });

  test("displays the message passed as props", () => {
    const testMsg = "Do you really want to logout?";
    setup(true, testMsg);
    expect(screen.getByText(testMsg)).toBeInTheDocument();
  });

  test("calls handleOnOk when clicking Logout button", () => {
    setup(true);
    const logoutBtn = screen.getByText("Logout");
    fireEvent.click(logoutBtn);
    expect(mockOnOk).toHaveBeenCalledTimes(1);
  });

  test("calls handleOnCancel when clicking Cancel button", () => {
    setup(true);
    const cancelBtn = screen.getByText("Cancel");
    fireEvent.click(cancelBtn);
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  test("calls handleOnCancel when clicking close icon", () => {
    setup(true);
    const closeIcon = screen.getByTestId("closecontainer");
    fireEvent.click(closeIcon);
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  test("does not render modal when isOpen = false", () => {
    setup(false);
    expect(screen.queryByText("Log Out")).not.toBeInTheDocument();
  });
});
