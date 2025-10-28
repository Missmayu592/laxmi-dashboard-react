import { HashRouter } from "react-router-dom";
import MainContext from "../contexts/MainContext";
import ThemeContext from "../contexts/ThemeContext";
import App from "../../src/App"
import { render } from "@testing-library/react";
const testFavorites = (props) => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <App />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("To test if Favorites is rendering without crash", () => {
    testFavorites();
});

