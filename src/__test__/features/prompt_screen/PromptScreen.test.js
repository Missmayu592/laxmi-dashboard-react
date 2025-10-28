import { render } from "@testing-library/react"
import MainContext from "../../../contexts/MainContext"
import { HashRouter } from "react-router-dom"
import PromptScreen from "../../../features/prompt_screen/PromptScreen"


const testPromptScreen = () => {
    return render(
        <MainContext>
            <HashRouter>
                <PromptScreen />
            </HashRouter>
        </MainContext >
    )
}

test("To test is testPromptScreen is rendering without crash", () => {
    testPromptScreen()
})
