import { render, waitFor, screen, fireEvent } from "@testing-library/react"
import MainContext from "../../../../contexts/MainContext"
import { HashRouter } from "react-router-dom"
import ThemeContext from "../../../../contexts/ThemeContext"
import Header from "../../../../shared/components/header/Header"
import { useNavigate } from "react-router-dom";

// Mock the useNavigate hook
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));

const mockNavigate = jest.fn();
beforeEach(() => {
    jest.clearAllMocks();
    useNavigate.mockImplementation(() => mockNavigate);
});

const testHeader = () => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <Header />
                </HashRouter>
            </MainContext >
        </ThemeContext>

    )
}

test("To test is Header is rendering without crash", () => {
    testHeader()
})
test("click logout button", async () => {
    testHeader();
    await waitFor(() => {
        expect(screen.getByTestId('open-logout')).toBeInTheDocument()
    })
    fireEvent.click(screen.getByTestId('open-logout'))
    expect(screen.getByTestId('logout-btn')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('logout-btn'));
    expect(mockNavigate).toHaveBeenCalledWith("/");
})
test("close logout button", async () => {
    testHeader();
    await waitFor(() => {
        expect(screen.getByTestId('open-logout')).toBeInTheDocument()
    })
    fireEvent.click(screen.getByTestId('open-logout'))
    expect(screen.getByTestId('logout-container')).toBeInTheDocument()
    const closeBtn = screen.getByTestId('logout-container');
    fireEvent.blur(closeBtn);
})



