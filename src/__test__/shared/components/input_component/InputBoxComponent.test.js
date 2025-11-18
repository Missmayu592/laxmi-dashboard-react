import { render, screen, fireEvent } from "@testing-library/react";
import InputBoxComponent from "../../../../shared/components/input_component/InputBoxComponent";
import { fetchApi } from "../../../../shared/services/http/HttpMethod";
 
jest.mock("../../../../shared/hooks/use_theme/useTheme", () => ({
  __esModule: true,
  default: () => ({ theme: { mode: "light" } })
}));

jest.mock(
  "../../../../shared/services/http/HttpMethod",
  () => ({
    fetchApi: jest.fn().mockResolvedValue({ success: true }),
  })
);

jest.mock(
  "../../../../shared/components/show/Show",
  () => ({ when, children }) => (when ? <>{children}</> : null)
);

Object.defineProperty(window, "sessionStorage", {
  value: { getItem: jest.fn().mockReturnValue("testUser") },
});

let mockOnSubmit, mockOnChange, mockOnClear, mockOnFocus, mockOnBlur;

beforeEach(() => {
  mockOnSubmit = jest.fn();
  mockOnChange = jest.fn();
  mockOnClear = jest.fn();
  mockOnFocus = jest.fn();
  mockOnBlur = jest.fn();
});

const setup = (props = {}) =>
  render(
    <InputBoxComponent
      value={props.value || ""}
      ansLength={props.ansLength ?? 0}
      loading={props.loading || false}
      qerror={props.qerror || false}
      onSubmit={mockOnSubmit}
      onChange={mockOnChange}
      onClear={mockOnClear}
      onFocus={mockOnFocus}
      onBlur={mockOnBlur}
      placeholder="Need some more information?"
    />
  );

 
test("renders input field", () => {
  setup();
  expect(screen.getByPlaceholderText("Need some more information?")).toBeInTheDocument();
});

test("calls onChange when typing", () => {
  setup();
  fireEvent.change(screen.getByTestId("input_comp"), { target: { value: "hello" } });
  expect(mockOnChange).toHaveBeenCalledWith("hello");
});

test("calls onSubmit on Enter when value exists", () => {
  setup({ value: "text" });
  fireEvent.keyDown(screen.getByTestId("input_comp"), { key: "Enter" });
  expect(mockOnSubmit).toHaveBeenCalled();
});

test("does NOT call onSubmit when value empty", () => {
  setup();
  fireEvent.keyDown(screen.getByTestId("input_comp"), { key: "Enter" });
  expect(mockOnSubmit).not.toHaveBeenCalled();
});

test("does NOT call onSubmit when loading", () => {
  setup({ value: "text", loading: true });
  fireEvent.keyDown(screen.getByTestId("input_comp"), { key: "Enter" });
  expect(mockOnSubmit).not.toHaveBeenCalled();
});

test("disables input while loading", () => {
  setup({ loading: true });
  expect(screen.getByTestId("input_comp")).toBeDisabled();
});

test("shows error when qerror=true", () => {
  setup({ qerror: true });
  expect(screen.getByText("Please type the question first.")).toBeInTheDocument();
});

test("Generate button click triggers submit", () => {
  setup({ value: "hello" });
  fireEvent.click(screen.getByTestId("submitSend1"));
  expect(mockOnSubmit).toHaveBeenCalled();
});

test("Stop button click triggers submit while loading", () => {
  setup({ loading: true, value: "hello" });
  fireEvent.click(screen.getByTestId("submitSend2"));
  expect(mockOnSubmit).not.toHaveBeenCalled();
});

test("Clear button triggers onClear when ansLength > 0", () => {
  const mockOnClear = jest.fn();

  setup({ loading: false, ansLength: 5, onClear: mockOnClear });

  fireEvent.click(screen.getByTestId("clearButton"));

  expect(mockOnClear).toHaveBeenCalled();
});
test("model dropdown triggers API on change", async () => {
  window.sessionStorage.getItem.mockReturnValue("testUser");

  fetchApi.mockResolvedValueOnce({ success: true });

  setup({});

  fireEvent.change(screen.getByRole("combobox"), { target: { value: "gpt-4o" } });

  expect(fetchApi).toHaveBeenCalledWith(
    "POST",
    expect.any(String),
    false,
    expect.objectContaining({
      selected_model: "gpt-4o",
      username: "testUser"
    })
  );
});


test("default model value is gpt-5-mini", () => {
  setup();
  expect(screen.getByRole("combobox")).toHaveValue("gpt-5-mini");
});
