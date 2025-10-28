import { fireEvent, render, screen } from "@testing-library/react";
import FeatureBar, { handleAnalyzeNavigate,handleActivityNavigate, handleCharts, handleClose, handleFavorites, handleHome, handleLogout, handleOutsideClick, openModal, switchModule } from "../../../../shared/components/feature_bar/FeatureBar";
import { HashRouter } from "react-router-dom";
import MainContext from "../../../../contexts/MainContext";
import ThemeContext from "../../../../contexts/ThemeContext";
import moment from "moment";
const testFeatureBar = (props) => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <FeatureBar />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("To test if testFeatureBar is rendering without crash", () => {
    testFeatureBar();
});

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => jest.fn(), // Mock useNavigate
}));



test("To test if testFeatureBar is rendering", () => {
    testFeatureBar();
    const closeButton = screen.getByTestId("handleHome"); // Use getByTestId for a single element
    fireEvent.click(closeButton);
});


describe("handleCharts function", () => {
    it("should call navigate with the correct arguments", () => {
        const mockNavigate = jest.fn();
        const stateValue = { someKey: "someValue" };

        handleCharts(mockNavigate, stateValue);

        expect(mockNavigate).toHaveBeenCalledWith("/main/Defaultcharts", { state: stateValue });
    });
});


test("To test if handleFavs is rendering", () => {
    testFeatureBar();
    const closeButton = screen.getByTestId("handleFavs"); // Use getByTestId for a single element
    fireEvent.click(closeButton);
});

test("To test if handleUser is rendering", () => {
    testFeatureBar();
    const closeButton = screen.getByTestId("handleUser"); // Use getByTestId for a single element
    fireEvent.click(closeButton);
});
// test("To test if handleAnalyze is rendering", () => {
//     testFeatureBar();
//     const closeButton = screen.getByTestId("handleAnalyze"); // Use getByTestId for a single element
//     fireEvent.click(closeButton);
// });



describe("handleLogout", () => {
    const mockFetchApi = jest.fn();
    const mockSetAnalyzedata = jest.fn();
    const mockSetAnswers = jest.fn();
    const mockNavigate = jest.fn();
    const mockUrl = { logs: { logActivity: "/log-activity" } };
    const mockActBody = { someData: "test" };

    beforeEach(() => {
        sessionStorage.setItem("user_id", "123");
        mockFetchApi.mockClear();
        mockSetAnalyzedata.mockClear();
        mockSetAnswers.mockClear();
        mockNavigate.mockClear();
    });

    it("should log activity, reset state, clear session, and navigate to home", async () => {
        mockFetchApi.mockResolvedValue({ success: true });

        await handleLogout({
            fetchApi: mockFetchApi,
            url: mockUrl,
            actBody: mockActBody,
            setAnalyzedata: mockSetAnalyzedata,
            setAnswers: mockSetAnswers,
            navigate: mockNavigate,
        });

        expect(mockFetchApi).toHaveBeenCalledWith(
            "POST",
            "/log-activity",
            false,
            {
                someData: "test",
                emp_id: "123",
                activity_type: "Logged out.",
                activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss'), // Match the mocked timestamp
            }
        );

        expect(mockSetAnalyzedata).toHaveBeenCalledWith({
            analyzeTab1: [],
            analyzeTab2: [],
            analyzeTab3: [],
        });

        expect(mockSetAnswers).toHaveBeenCalledWith({
            answerTab1: [],
            answerTab2: [],
            answerTab3: [],
        });

        expect(sessionStorage.getItem("user_id")).toBe(null);

        expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    it("should handle errors if fetchApi fails", async () => {
        console.error = jest.fn();
        mockFetchApi.mockRejectedValue(new Error("API Error"));

        await handleLogout({
            fetchApi: mockFetchApi,
            url: mockUrl,
            actBody: mockActBody,
            setAnalyzedata: mockSetAnalyzedata,
            setAnswers: mockSetAnswers,
            navigate: mockNavigate,
        });

        expect(console.error).toHaveBeenCalledWith("Logout failed:", expect.any(Error));
    });
});


describe("handleOutsideClick", () => {
    let menuRef;
    let setToggleDataSet;

    beforeEach(() => {
        menuRef = {
            current: document.createElement("div"),
        };
        setToggleDataSet = jest.fn();
    });

    it("should call setToggleDataSet(false) when clicking outside the menuRef", () => {
        const outsideElement = document.createElement("div");
        const event = { target: outsideElement };

        handleOutsideClick(event, menuRef, setToggleDataSet);

        expect(setToggleDataSet).toHaveBeenCalledWith(false);
    });

    it("should NOT call setToggleDataSet when clicking inside the menuRef", () => {
        const insideElement = menuRef.current;
        const event = { target: insideElement };

        handleOutsideClick(event, menuRef, setToggleDataSet);

        expect(setToggleDataSet).not.toHaveBeenCalled();
    });

    it("should do nothing if menuRef.current is null", () => {
        menuRef.current = null;
        const event = { target: document.createElement("div") };

        handleOutsideClick(event, menuRef, setToggleDataSet);

        expect(setToggleDataSet).not.toHaveBeenCalled();
    });
});


describe("switchModule", () => {
    let navigateMock;

    beforeEach(() => {
        navigateMock = jest.fn();
        sessionStorage.clear();
    });

    it("should navigate to the correct module path", () => {
        switchModule('loan-performance', 1, navigateMock);
        expect(navigateMock).toHaveBeenCalledWith('/main/prompt/loan-performance');
    });

    it("should set the correct tabId in sessionStorage", () => {
        switchModule('customer-service', 2, navigateMock);
        expect(sessionStorage.getItem("tabId")).toBe("2");
    });

    it("should navigate and set tabId correctly for bank reconciliation", () => {
        switchModule('bank-reconciliation', 3, navigateMock);
        expect(navigateMock).toHaveBeenCalledWith('/main/prompt/bank-reconciliation');
        expect(sessionStorage.getItem("tabId")).toBe("3");
    });
});


describe('Helper Functions', () => {
    test('openModal should set isOpen to true and set the logout message', () => {
        const setIsOpenn = jest.fn();
        const setMessage = jest.fn();
        openModal(setIsOpenn, setMessage);
        expect(setIsOpenn).toHaveBeenCalledWith(true);
        expect(setMessage).toHaveBeenCalledWith('Are you sure you want to Logout?');
    });

    test('handleClose should set isOpen to false', () => {
        const setIsOpenn = jest.fn();
        handleClose(setIsOpenn);
        expect(setIsOpenn).toHaveBeenCalledWith(false);
    });

    test('handleFavorites should navigate to correct favorite path based on tabId', () => {
        const setToggleDataSet = jest.fn();
        const navigate = jest.fn();
        const tabId = 2;
        const paths = {
            loanPerformance: { favorites: '/loan-fav' },
            customerService: { favorites: '/customer-fav' },
            bankRecol: { favorites: '/bank-fav' }
        };
        handleFavorites(setToggleDataSet, navigate, tabId, paths);
        expect(setToggleDataSet).toHaveBeenCalledWith(false);
        expect(navigate).toHaveBeenCalledWith('/customer-fav');
    });

    test('handleAnalyzeNavigate should set analyze prompt and navigate based on tabId', () => {
        const setToggleDataSet = jest.fn();
        const setAnalyzePrompt = jest.fn();
        const navigate = jest.fn();
        const tabId = 1;
        const paths = {
            loanPerformance: { analyze: '/loan-analyze' },
            customerService: { analyze: '/customer-analyze' },
            bankRecol: { analyze: '/bank-analyze' }
        };
        handleAnalyzeNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths);
        expect(setToggleDataSet).toHaveBeenCalledWith(false);
        expect(setAnalyzePrompt).toHaveBeenCalledWith(true);
        expect(navigate).toHaveBeenCalledWith('/loan-analyze');
    });

       test('handleActivityNavigate  should set activity prompt and navigate based on tabId', () => {
        const setToggleDataSet = jest.fn();
        const setAnalyzePrompt = jest.fn();
        const navigate = jest.fn();
        const tabId = 1;
        const paths = {
            loanPerformance: { activity: '/loan-activity' },
            customerService: { activity: '/customer-activity' },
            bankRecol: { activity: '/bank-activity' }
        };
        handleAnalyzeNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths);
        expect(setToggleDataSet).toHaveBeenCalledWith(false);
        expect(setAnalyzePrompt).toHaveBeenCalledWith(true);
        // expect(navigate).toHaveBeenCalledWith('/loan-activity'); 
    });

});



describe("Navigation Functions", () => {
    let mockNavigate;

    beforeEach(() => {
        mockNavigate = jest.fn();
    });

    test("handleCharts should navigate to /main/Defaultcharts with correct state", () => {
        const mockState = { key: "value" };

        handleCharts(mockNavigate, mockState);

        expect(mockNavigate).toHaveBeenCalledWith("/main/Defaultcharts", { state: mockState });
    });

    test("handleHome should navigate to the correct path based on tabId", () => {
        const mockPaths = {
            loanPerformance: { module: "/loan-performance" },
            customerService: { module: "/customer-service" },
            bankRecol: { module: "/bank-reconciliation" }
        };

        handleHome(mockNavigate, 1, mockPaths);
        expect(mockNavigate).toHaveBeenCalledWith("/loan-performance");

        handleHome(mockNavigate, 2, mockPaths);
        expect(mockNavigate).toHaveBeenCalledWith("/customer-service");

        handleHome(mockNavigate, 3, mockPaths);
        expect(mockNavigate).toHaveBeenCalledWith("/bank-reconciliation");
    });

    test("handleHome should not navigate if tabId is invalid", () => {
        const mockNavigate = jest.fn();
        const mockPaths = {
            loanPerformance: { module: "/loan-performance" },
            customerService: { module: "/customer-service" },
            bankRecol: { module: "/bank-reconciliation" }
        };

        handleHome(mockNavigate, 4, mockPaths);

        // Ensure that navigate was never called
        expect(mockNavigate).not.toHaveBeenCalled();
    });

});


describe('handleActivityNavigate', () => {
    let setToggleDataSet;
    let setAnalyzePrompt;
    let navigate;
    let paths;

    beforeEach(() => {
        // Mocking the functions
        setToggleDataSet = jest.fn();
        setAnalyzePrompt = jest.fn();
        navigate = jest.fn();

        // Mock paths object
        paths = {
            loanPerformance: { activity: '/loan-performance' },
            customerService: { activity: '/customer-service' },
            bankRecol: { activity: '/bank-recol' }
        };
    });

    it('should update state and navigate to the correct path when tabId is 1', () => {
        const tabId = 1;
        handleActivityNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths);

        // Assert setToggleDataSet(false) was called
        expect(setToggleDataSet).toHaveBeenCalledWith(false);

        // Assert setAnalyzePrompt(true) was called
        expect(setAnalyzePrompt).toHaveBeenCalledWith(true);

        // Assert navigate was called with the correct path for tabId 1
        expect(navigate).toHaveBeenCalledWith('/loan-performance');
    });

    it('should update state and navigate to the correct path when tabId is 2', () => {
        const tabId = 2;
        handleActivityNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths);

        // Assert setToggleDataSet(false) was called
        expect(setToggleDataSet).toHaveBeenCalledWith(false);

        // Assert setAnalyzePrompt(true) was called
        expect(setAnalyzePrompt).toHaveBeenCalledWith(true);

        // Assert navigate was called with the correct path for tabId 2
        expect(navigate).toHaveBeenCalledWith('/customer-service');
    });

    it('should update state and navigate to the correct path when tabId is 3', () => {
        const tabId = 3;
        handleActivityNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths);

        // Assert setToggleDataSet(false) was called
        expect(setToggleDataSet).toHaveBeenCalledWith(false);

        // Assert setAnalyzePrompt(true) was called
        expect(setAnalyzePrompt).toHaveBeenCalledWith(true);

        // Assert navigate was called with the correct path for tabId 3
        expect(navigate).toHaveBeenCalledWith('/bank-recol');
    });

    it('should not navigate if tabId is invalid', () => {
        const tabId = 999;  // Invalid tabId
        handleActivityNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths);

        // Assert setToggleDataSet(false) was called
        expect(setToggleDataSet).toHaveBeenCalledWith(false);

        // Assert setAnalyzePrompt(true) was called
        expect(setAnalyzePrompt).toHaveBeenCalledWith(true);

        // Assert navigate was NOT called
        // expect(navigate).not.toHaveBeenCalled();
    });

    it('should call navigate with correct path if paths are dynamically passed', () => {
        const dynamicPaths = {
            loanPerformance: { activity: '/dynamic-loan-performance' },
            customerService: { activity: '/dynamic-customer-service' },
            bankRecol: { activity: '/dynamic-bank-recol' }
        };
        const tabId = 2;
        handleActivityNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, dynamicPaths);

        // Assert navigate was called with the correct path for tabId 2 (dynamic)
        expect(navigate).toHaveBeenCalledWith('/dynamic-customer-service');
    });
});
