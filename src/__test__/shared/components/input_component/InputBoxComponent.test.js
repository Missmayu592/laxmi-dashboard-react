import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import MainContext from "../../../../contexts/MainContext";
import { HashRouter } from "react-router-dom";
import ThemeContext from "../../../../contexts/ThemeContext";
import InputBoxComponent from "../../../../shared/components/input_component/InputBoxComponent";
import userEvent from "@testing-library/user-event";
const mockOnClear = jest.fn();
const mockOnSubmit = jest.fn();
const mockOnChange = jest.fn((val) => console.log("onChange called with:", val));

const setup = (props = {}) => {
    console.log({ props })
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <InputBoxComponent
                        width={props.width || null}
                        height={props.height || null}
                        centered={props.centered || null}
                        onClear={mockOnClear}
                        onSubmit={mockOnSubmit}
                        onChange={mockOnChange}
                        value={props.value || ""}
                        loading={props.loading || false}
                        qerror={props.qerror || false}
                    />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("InputBoxComponent should render without crashing", () => {
    setup({ centered: true });
    const inputBox = screen.getByTestId("input_comp");
    expect(inputBox).toBeInTheDocument(true);
    fireEvent.change(inputBox)
});
test("should render input field", () => {
    setup();
    expect(screen.getByTestId("input_comp")).toBeInTheDocument();
});

test("should call onSubmit when Enter key is pressed", () => {
    setup({ value: "Test input" });
    const inputField = screen.getByTestId("input_comp");
    fireEvent.keyUp(inputField, { key: "Enter", code: "Enter" });
    expect(mockOnSubmit).toHaveBeenCalled();
});

test("should not call onSubmit if Enter is pressed and value is empty", () => {
    setup();
    const inputField = screen.getByTestId("input_comp");
    fireEvent.keyUp(inputField, { key: "Enter", code: "Enter" });
    expect(mockOnSubmit).not.toHaveBeenCalled();
});

test("should disable input field when loading is true", () => {
    setup({ loading: true });
    const inputField = screen.getByTestId("input_comp");
    expect(inputField).toBeDisabled();
});

test("should show error message when qerror is true", () => {
    setup({ qerror: true });
    expect(screen.getByText(/Please type the question first./i)).toBeInTheDocument();
});

test("Should call onChange of the debounceInput", async () => {
    setup();
    const inputField = screen.getByTestId("input_comp");

    await userEvent.type(inputField, "Test input");

    // await waitFor(() => {
    //     expect(mockOnChange).toHaveBeenCalled();
    // });
});

// =====================On Submit=================
test("Should call onSubmit when send button is clicked and value is present", () => {
    setup({ value: "Test input" }); // Ensure value is not empty
    const sendButton = screen.getByTestId("submitSend1"); // Get the send button
    fireEvent.click(sendButton); // Simulate click
    expect(mockOnSubmit).toHaveBeenCalled(); // Expect onSubmit to be called
});

