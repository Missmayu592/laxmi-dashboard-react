import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import MainContext from "../../../../contexts/MainContext"
import { HashRouter } from "react-router-dom"
import ThemeContext from "../../../../contexts/ThemeContext"
import NotFound from "../../../../shared/pages/not_found/NotFound"


jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));

const testNotFound = () => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <NotFound />
                </HashRouter>
            </MainContext >
        </ThemeContext>

    )
}

test("To test is NotFound is rendering without crash", async () => {
    const navigate = jest.fn(); // Mock implementation for navigate
    jest.spyOn(require("react-router-dom"), "useNavigate").mockReturnValue(navigate);
    testNotFound()
    const backButton = screen.getByTestId("back_icon");
    await waitFor(() => {
        expect(backButton).toBeInTheDocument();
    });
    fireEvent.click(backButton);
})

