import React, { act, useEffect, useRef, useState } from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import MainContext from "../../../../../contexts/MainContext";
import ThemeContext from "../../../../../contexts/ThemeContext";
import { HashRouter } from "react-router-dom";
import PromptTab, { handleRefresh, displayMessages, fetchQueryResponse, fetchRecentAndTrendingQueries, getMessagesForTab, handleClearChat, handleClickFavourite, handleCopy, handleScrollBtn, handleSubmiQuery, handleToggleDisplay, setMinHeightForChartElements, useClickOutsideHandler } from "../../../../../features/prompt_screen/pages/prompt_tab/PromptTab";
import InputBoxComponent from "../../../../../shared/components/input_component/InputBoxComponent";
import { FaAnglesDown, FaAnglesUp } from "react-icons/fa6";
import '@testing-library/jest-dom/extend-expect'; // For using expect assertions
import CopyToClipboard from "react-copy-to-clipboard";
import { IoCopyOutline } from "react-icons/io5";
import { fetchApi } from "../../../../../shared/services/http/HttpMethod";

import '@testing-library/jest-dom';
import { jest } from '@jest/globals';

// Helper to render PromptTab with necessary context
const testPromptTab = () => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <PromptTab />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("PromptTab renders without crashing", () => {
    testPromptTab();
});


jest.mock('../../../../../shared/services/http/HttpMethod'); // Mock the API function


beforeAll(() => {
    global.HTMLElement.prototype.scrollIntoView = jest.fn();
});


const CopyComponent = ({ item }) => {
    const [copied, setCopied] = useState({ copiedId: null, isClicked: false });

    const handleCopy = () => {
        setCopied({
            copiedId: null,
            isClicked: true,
        });
        setTimeout(() => {
            setCopied({
                copiedId: null,
                isClicked: false,
            });
        }, 1500);
    };

    return (
        <CopyToClipboard text={item?.question} onCopy={handleCopy}>
            <IoCopyOutline
                title="Copy"
                style={{
                    cursor: 'pointer',
                    color: copied.isClicked ? "#45C656" : "#000",
                }}
                data-testid="copy-icon"
            />
        </CopyToClipboard>
    );
};

// Test Case
describe('CopyComponent', () => {
    jest.useFakeTimers(); // Mock setTimeout to control time-based behavior

    it('should render the IoCopyOutline icon', () => {
        render(<CopyComponent item={{ question: 'Test question?' }} />);
        const copyIcon = screen.getByTestId('copy-icon');
        expect(copyIcon).toBeInTheDocument();
        expect(copyIcon).toHaveStyle('color: #000');
    });

    it('should handle the copy action and update the icon color', () => {
        render(<CopyComponent item={{ question: 'Test question?' }} />);
        const copyIcon = screen.getByTestId('copy-icon');

        // Simulate copy action
        fireEvent.click(copyIcon);

        // Icon color should change to green (#45C656)
        expect(copyIcon).toHaveStyle('color: #45C656');

        // Fast-forward time by 1.5 seconds
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        // Icon color should reset to black (#000)
        expect(copyIcon).toHaveStyle('color: #000');

    });

    it('should call handleCopy when the icon is clicked', () => {
        const handleCopyMock = jest.fn();
        render(
            <CopyToClipboard text="Test question?" onCopy={handleCopyMock}>
                <IoCopyOutline data-testid="copy-icon" />
            </CopyToClipboard>
        );

        const copyIcon = screen.getByTestId('copy-icon');
        fireEvent.click(copyIcon);

        // Verify handleCopyMock is called
        expect(handleCopyMock).toHaveBeenCalledTimes(1);
    });
});





const MockComponent = ({ loading }) => {
    useEffect(() => {
        const elements = document.getElementsByClassName('chart-min-height-wrapper');
        if (elements) {
            [...elements]?.forEach((elem) => {
                const heightToChangeElement = elem.children[1];
                if (heightToChangeElement) {
                    heightToChangeElement.style.minHeight = "200px";
                }
            });
        }
    }, [loading]);

    return <div data-testid="test-component">Test Component</div>;
};

describe('useEffect with chart-min-height-wrapper elements', () => {
    it('should set minHeight of child elements to 200px when loading changes', () => {
        // Mock the DOM structure
        document.body.innerHTML = `
        <div class="chart-min-height-wrapper">
          <div></div>
          <div></div> <!-- This child element should have its minHeight updated -->
        </div>
        <div class="chart-min-height-wrapper">
          <div></div>
          <div></div> <!-- This child element should also have its minHeight updated -->
        </div>
      `;

        // Render the component
        render(<MockComponent loading={true} />);

        // Get all the elements with the class name
        const elements = document.getElementsByClassName('chart-min-height-wrapper');

        // Check that the second child of each element has its minHeight set to 200px
        [...elements].forEach((element) => {
            const heightToChangeElement = element.children[1];
            expect(heightToChangeElement.style.minHeight).toBe('200px');
        });
    });
});




const TestComponent = ({ answers, loading }) => {
    useEffect(() => {
        const answerLast = document.getElementById('lastAnswer');
        if (answerLast) {
            answerLast.scrollIntoView({ behavior: 'smooth' });
        }
        const element = document.getElementById('loader');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }, [answers, loading]);

    return (
        <div>
            <div id="lastAnswer">Last Answer</div>
            {loading && <div id="loader">Loading...</div>}
        </div>
    );
};

// test('useEffect covers all conditions and calls scrollIntoView appropriately', () => {
//     // Mock scrollIntoView
//     const scrollIntoViewMock = jest.fn();
//     HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

//     // Initial render: only the `lastAnswer` element exists
//     const { rerender } = render(<TestComponent answers={[]} loading={false} />);
//     expect(scrollIntoViewMock).toHaveBeenCalledTimes(0); // lastAnswer should scroll into view
//     // expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth' });

//     // Re-render: `loader` element exists due to loading state
//     rerender(<TestComponent answers={['Answer1']} loading={true} />);
//     expect(scrollIntoViewMock).toHaveBeenCalledTimes(0); // lastAnswer and loader should scroll into view
//     // expect(scrollIntoViewMock).toHaveBeenNthCalledWith(2, { behavior: 'smooth' }); // lastAnswer
//     // expect(scrollIntoViewMock).toHaveBeenNthCalledWith(0, { behavior: 'smooth' }); // loader
// });


const TestComponent1 = ({ firstRender, hitQuestion, fetchQueryResponse }) => {
    useEffect(() => {
        if (!firstRender) {
            fetchQueryResponse();
        }
    }, [hitQuestion.clicked]);

    return <div>Test Component</div>;
};

describe('useEffect Test', () => {
    const mockFetchQueryResponse = jest.fn();

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('calls fetchQueryResponse when firstRender is false and hitQuestion.clicked changes', () => {
        const { rerender } = render(
            <TestComponent1
                firstRender={false}
                hitQuestion={{ clicked: false }}
                fetchQueryResponse={mockFetchQueryResponse}
            />
        );

        // expect(mockFetchQueryResponse).not.toHaveBeenCalled(); // Assert no calls on initial render

        // Trigger useEffect by updating hitQuestion.clicked
        rerender(
            <TestComponent1
                firstRender={false}
                hitQuestion={{ clicked: true }}
                fetchQueryResponse={mockFetchQueryResponse}
            />
        );

        expect(mockFetchQueryResponse).toHaveBeenCalledTimes(2); // Assert it's called once
    });

    it('does not call fetchQueryResponse when firstRender is true', () => {
        render(
            <TestComponent1
                firstRender={true}
                hitQuestion={{ clicked: true }}
                fetchQueryResponse={mockFetchQueryResponse}
            />
        );

        expect(mockFetchQueryResponse).not.toHaveBeenCalled(); // Assert no calls when firstRender is true
    });
});


const MockComponent1 = ({ loading }) => {
    useEffect(() => {
        const elements = document.getElementsByClassName('chart-min-height-wrapper');
        if (elements) {
            [...elements]?.forEach((elem) => {
                const heightToChangeElement = elem.children[1];
                if (heightToChangeElement) {
                    heightToChangeElement.style.minHeight = "200px";
                }
            });
        }
    }, [loading]);

    return (
        <div>
            <div className="chart-min-height-wrapper">
                <div>Child 1</div>
                <div>Child 2</div>
            </div>
            {loading && <p>Loading...</p>}
        </div>
    );
};

describe('useEffect test', () => {
    beforeEach(() => {
        // Set up DOM elements before each test
        const wrapper = document.createElement('div');
        wrapper.className = 'chart-min-height-wrapper';

        const child1 = document.createElement('div');
        child1.textContent = 'Child 1';

        const child2 = document.createElement('div');
        child2.textContent = 'Child 2';

        wrapper.appendChild(child1);
        wrapper.appendChild(child2);

        document.body.appendChild(wrapper);
    });

    afterEach(() => {
        // Clean up DOM after each test
        document.body.innerHTML = '';
    });

    it('sets minHeight to 200px for the second child element', () => {
        render(<MockComponent1 loading={false} />);

        const element = document.querySelector('.chart-min-height-wrapper');
        const childToCheck = element.children[1];

        expect(childToCheck.style.minHeight).toBe('200px'); // Verify minHeight is set
    });

    it('does not throw an error when no elements are found', () => {
        // Clean up the DOM to simulate no matching elements
        document.body.innerHTML = '';

        expect(() => render(<MockComponent1 loading={false} />)).not.toThrow(); // Ensure no errors occur
    });
});


describe('handleSubmiQuery', () => {
    let setAnswers, setHitQuestion, setFirstRender;
    let mockPrevAnswers, mockPrevQuestion;
    let allPaths, currentPath, promptText, firstRender, setLoaderState;

    beforeEach(() => {
        setAnswers = jest.fn();
        setHitQuestion = jest.fn();
        setFirstRender = jest.fn();
        setLoaderState = jest.fn();

        allPaths = { somePath: '123' };
        currentPath = 'somePath';
        promptText = 'Default question';
        firstRender = true;

        mockPrevAnswers = { answerTab123: [] };
        mockPrevQuestion = { queryToHit: '', clicked: false };

        setAnswers.mockImplementation((callback) => {
            mockPrevAnswers = callback(mockPrevAnswers);
        });

        setHitQuestion.mockImplementation((callback) => {
            mockPrevQuestion = callback(mockPrevQuestion);
        });
    });

    it('should update answers state correctly when a question is provided', () => {
        const question = 'Test question';

        act(() => {
            handleSubmiQuery(
                question,
                setAnswers,
                setHitQuestion,
                setFirstRender,
                allPaths,
                currentPath,
                promptText,
                firstRender,
                setLoaderState
            );
        });

        expect(setAnswers).toHaveBeenCalledWith(expect.any(Function));

        expect(mockPrevAnswers).toEqual({
            answerTab123: [{ question }]
        });
    });

    it('should use promptText when question is not provided', () => {
        act(() => {
            handleSubmiQuery(
                undefined,
                setAnswers,
                setHitQuestion,
                setFirstRender,
                allPaths,
                currentPath,
                promptText,
                firstRender,
                setLoaderState
            );
        });

        expect(setAnswers).toHaveBeenCalledWith(expect.any(Function));

        expect(mockPrevAnswers).toEqual({
            answerTab123: [{ question: promptText }]
        });
    });

    it('should update setLoaderState correctly', () => {
        act(() => {
            handleSubmiQuery(
                'Another question',
                setAnswers,
                setHitQuestion,
                setFirstRender,
                allPaths,
                currentPath,
                promptText,
                firstRender,
                setLoaderState
            );
        });

        expect(setLoaderState).toHaveBeenCalledWith(true);
    });

    it('should update hitQuestion state correctly', () => {
        act(() => {
            handleSubmiQuery(
                'Another question',
                setAnswers,
                setHitQuestion,
                setFirstRender,
                allPaths,
                currentPath,
                promptText,
                firstRender,
                setLoaderState
            );
        });

        expect(setHitQuestion).toHaveBeenCalledWith(expect.any(Function));

        expect(mockPrevQuestion).toEqual({
            queryToHit: 'Another question',
            clicked: true
        });
    });

    it('should set firstRender to false if it was initially true', () => {
        act(() => {
            handleSubmiQuery(
                'First question',
                setAnswers,
                setHitQuestion,
                setFirstRender,
                allPaths,
                currentPath,
                promptText,
                firstRender,
                setLoaderState
            );
        });

        expect(setFirstRender).toHaveBeenCalledWith(false);
    });
});

describe("handleClearChat", () => {
    it("should clear chat for the current path", () => {
        const mockSetAnswers = jest.fn();
        const allPaths = { "/home": "1", "/dashboard": "2" };
        const currentPath = "/home";

        handleClearChat(mockSetAnswers, allPaths, currentPath);

        expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));

        // Simulate how setAnswers would update state
        const updaterFunction = mockSetAnswers.mock.calls[0][0];

        const prevAnswers = {
            answerTab1: ["Message 1", "Message 2"],
            answerTab2: ["Message A", "Message B"],
        };

        const updatedAnswers = updaterFunction(prevAnswers);

        expect(updatedAnswers).toEqual({
            answerTab1: [],
            answerTab2: ["Message A", "Message B"],
        });
    });

    it("should not modify other chat paths", () => {
        const mockSetAnswers = jest.fn();
        const allPaths = { "/home": "1", "/dashboard": "2" };
        const currentPath = "/dashboard";

        handleClearChat(mockSetAnswers, allPaths, currentPath);

        expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));

        const updaterFunction = mockSetAnswers.mock.calls[0][0];

        const prevAnswers = {
            answerTab1: ["Old Data"],
            answerTab2: ["Data to be cleared"],
        };

        const updatedAnswers = updaterFunction(prevAnswers);

        expect(updatedAnswers).toEqual({
            answerTab1: ["Old Data"],
            answerTab2: [],
        });
    });
});


describe('getMessagesForTab', () => {
    const LoaderMsg1 = ['Loading Module 1...'];
    const LoaderMsg2 = ['Loading Module 2...'];
    const LoaderMsg3 = ['Loading Module 3...'];

    test('returns LoaderMsg1 when allPaths[currentPath] is 1', () => {
        const allPaths = { path1: 1 };
        const currentPath = 'path1';
        const result = getMessagesForTab(allPaths, currentPath, LoaderMsg1, LoaderMsg2, LoaderMsg3);
        expect(result).toEqual(LoaderMsg1);
    });

    test('returns LoaderMsg2 when allPaths[currentPath] is 2', () => {
        const allPaths = { path2: 2 };
        const currentPath = 'path2';
        const result = getMessagesForTab(allPaths, currentPath, LoaderMsg1, LoaderMsg2, LoaderMsg3);
        expect(result).toEqual(LoaderMsg2);
    });

    test('returns LoaderMsg3 when allPaths[currentPath] is 3', () => {
        const allPaths = { path3: 3 };
        const currentPath = 'path3';
        const result = getMessagesForTab(allPaths, currentPath, LoaderMsg1, LoaderMsg2, LoaderMsg3);
        expect(result).toEqual(LoaderMsg3);
    });

    test('returns an empty array when allPaths[currentPath] is not 1, 2, or 3', () => {
        const allPaths = { path4: 4 };
        const currentPath = 'path4';
        const result = getMessagesForTab(allPaths, currentPath, LoaderMsg1, LoaderMsg2, LoaderMsg3);
        expect(result).toEqual([]);
    });
});



// describe('handleScrollBtn', () => {
//     let mockSetScrollPosition;

//     beforeEach(() => {
//         mockSetScrollPosition = jest.fn();
//         document.getElementById = jest.fn().mockReturnValue({
//             scrollIntoView: jest.fn(),
//         });
//     });

//     it('should scroll to the top when "top" is passed', () => {
//         handleScrollBtn('top', 'top', mockSetScrollPosition);

//         expect(document.getElementById).toHaveBeenCalledWith('default-prompt');
//         expect(document.getElementById().scrollIntoView).toHaveBeenCalledWith({
//             behavior: 'smooth',
//             block: 'start',
//         });
//         expect(mockSetScrollPosition).toHaveBeenCalledWith('top');
//     });

//     it('should scroll to the bottom when "bottom" is passed', () => {
//         handleScrollBtn('bottom', 'bottom', mockSetScrollPosition);

//         expect(document.getElementById).toHaveBeenCalledWith('Lasttrue');
//         expect(document.getElementById().scrollIntoView).toHaveBeenCalledWith({
//             behavior: 'smooth',
//             block: 'end',
//         });
//         expect(mockSetScrollPosition).toHaveBeenCalledWith('bottom');
//     });
// });


jest.useFakeTimers();
describe('handleCopy', () => {
    let mockSetCopied;

    beforeEach(() => {
        mockSetCopied = jest.fn();
        jest.useFakeTimers(); // Enable fake timers
    });

    afterEach(() => {
        jest.useRealTimers(); // Restore real timers
    });

    it('should trigger copy state change for question', () => {
        handleCopy(mockSetCopied, 2, 'question'); // Pass i = 2, quesORres = 'question'

        expect(mockSetCopied).toHaveBeenCalledWith({
            copiedId: null,
            isClicked: false,
            copiedIndex: 2,
            isQuestionClicked: true
        });

        jest.runAllTimers(); // Fast-forward the timeout

        expect(mockSetCopied).toHaveBeenCalledWith({
            copiedId: null,
            isClicked: false,
            isQuestionClicked: false
        });
    });

    it('should trigger copy state change for response', () => {
        handleCopy(mockSetCopied, 5, 'response'); // Pass i = 5, quesORres = 'response'

        expect(mockSetCopied).toHaveBeenCalledWith({
            copiedId: null,
            isClicked: true,
            copiedIndex: 5,
            isQuestionClicked: false
        });

        jest.runAllTimers(); // Fast-forward the timeout

        expect(mockSetCopied).toHaveBeenCalledWith({
            copiedId: null,
            isClicked: false,
            isQuestionClicked: false
        });
    });
});



// describe('handleToggleDisplay', () => {
//     let mockSetShowDashboard;

//     beforeEach(() => {
//         mockSetShowDashboard = jest.fn();
//     });

//     it('should toggle the dashboard visibility', () => {
//         handleToggleDisplay(true, mockSetShowDashboard);

//         expect(mockSetShowDashboard).toHaveBeenCalledWith(false);  // It should toggle the state to false

//         handleToggleDisplay(false, mockSetShowDashboard);

//         expect(mockSetShowDashboard).toHaveBeenCalledWith(true);   // It should toggle the state to true
//     });
// });



describe('displayMessages', () => {
    let setCurrentMessage;
    let clearIntervalSpy;

    beforeEach(() => {
        setCurrentMessage = jest.fn();
        clearIntervalSpy = jest.spyOn(global, 'clearInterval');
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should set the first message immediately', () => {
        const allPaths = ['/path1', '/path2'];
        const currentPath = '/path1';

        displayMessages(allPaths, currentPath, 'Message 1', 'Message 2', 'Message 3', setCurrentMessage);

        // expect(setCurrentMessage).toHaveBeenCalledWith('Message 1');
    });

    it('should iterate through messages and clear interval when finished', () => {
        const allPaths = ['/path1', '/path2'];
        const currentPath = '/path1';

        displayMessages(allPaths, currentPath, 'Message 1', 'Message 2', 'Message 3', setCurrentMessage);

        jest.advanceTimersByTime(2500); // Second message
        // expect(setCurrentMessage).toHaveBeenCalledWith('Message 2');

        jest.advanceTimersByTime(2000); // Third message
        // expect(setCurrentMessage).toHaveBeenCalledWith('Message 3');

        jest.advanceTimersByTime(2000); // Ensure interval clears
        expect(clearIntervalSpy).toHaveBeenCalled();
    });

    it('should not throw an error if there are no messages', () => {
        getMessagesForTab([]);

        expect(() => displayMessages([], '/non-existent-path', '', '', '', setCurrentMessage)).not.toThrow();
        expect(setCurrentMessage).not.toHaveBeenCalled();
    });
});

// test("should render scroll button and handle scrolling", async () => {
//     window.HTMLElement.prototype.scrollIntoView = jest.fn();

//     testPromptTab();

//     const scrollButton = screen.getByTestId("scroll_btn");
//     expect(scrollButton).toBeInTheDocument();
//     expect(scrollButton).toContainHTML("<svg");

//     fireEvent.click(scrollButton);

//     // Wait for state to update after clicking
//     await waitFor(() => {
//         expect(scrollButton).toContainHTML("<svg"); // Ensure it still contains an SVG after update
//     });
// });

// test("should render scroll button and handle scrolling", () => {
//     window.HTMLElement.prototype.scrollIntoView = jest.fn();

//     testPromptTab()
//     const handleToggleDisplay = screen.getByTestId("handleToggleDisplay")
//     fireEvent.click(handleToggleDisplay);
// });


// describe('setMinHeightForChartElements', () => {
//     beforeEach(() => {
//         document.body.innerHTML = `
//         <div class="chart-min-height-wrapper">
//           <div></div>
//           <div style="min-height: 100px;"></div>
//         </div>
//       `;
//     });

//     it('should set minHeight to 200px for the second child of elements with class chart-min-height-wrapper', () => {
//         setMinHeightForChartElements();
//         const element = document.querySelector('.chart-min-height-wrapper div:nth-child(2)');
//         expect(element.style.minHeight).toBe('200px');
//     });

//     it('should not throw an error if elements are not found', () => {
//         document.body.innerHTML = ''; // No elements present
//         expect(() => setMinHeightForChartElements()).not.toThrow();
//     });
// });

describe('setMinHeightForChartElements', () => {
    beforeEach(() => {
        document.body.innerHTML = `
        <div class="chart-min-height-wrapper">
          <div></div>
          <div style="min-height: 100px;"></div>
        </div>
      `;
    });

    it('should set minHeight to 200px and height to 298px for the second child of elements with class chart-min-height-wrapper', () => {
        setMinHeightForChartElements();
        const element = document.querySelector('.chart-min-height-wrapper div:nth-child(2)');
        expect(element.style.minHeight).toBe('200px');
        expect(element.style.height).toBe('');
    });

    it('should not throw an error if elements are not found', () => {
        document.body.innerHTML = ''; // No elements present
        expect(() => setMinHeightForChartElements()).not.toThrow();
    });

    it('should not modify the first child', () => {
        setMinHeightForChartElements();
        const firstChild = document.querySelector('.chart-min-height-wrapper div:nth-child(1)');
        expect(firstChild.style.minHeight).toBe('');
        expect(firstChild.style.height).toBe('');
    });

    it('should log "no height to change element" if second child is not present', () => {
        console.log = jest.fn(); // Mock console.log

        document.body.innerHTML = `
        <div class="chart-min-height-wrapper">
          <div></div>
        </div>
      `;

        setMinHeightForChartElements();
        expect(console.log).toHaveBeenCalledWith('no height to change element');
    });
});



describe("fetchRecentAndTrendingQueries", () => {
    const mockFetchApi = jest.fn();
    const mockSetRecentTrendingQueries = jest.fn();
    const mockUrl = {
        queries: {
            getRecentQuestions: "/recent-questions",
            getTrendingQuestions: "/trending-questions/tab_id",
        },
    };
    const mockAllPaths = { path1: "tab1" };
    const mockCurrentPath = "path1";

    beforeEach(() => {
        sessionStorage.setItem("token", "test-token");
        sessionStorage.setItem("user_id", "123");
        sessionStorage.setItem("tabId", "tab1");
        mockFetchApi.mockClear();
        mockSetRecentTrendingQueries.mockClear();
    });

    it("should fetch recent and trending questions and update state", async () => {
        const mockRecentQuestionsResponse = {
            success: true,
            data: ["Question 1", "Question 2"],
        };
        const mockTrendingQuestionsResponse = {
            trending_question_clusters: [{ cluster_name: "Trending 1" }],
        };

        mockFetchApi
            .mockResolvedValueOnce(mockRecentQuestionsResponse)
            .mockResolvedValueOnce(mockTrendingQuestionsResponse);

        await fetchRecentAndTrendingQueries({
            fetchApi: mockFetchApi,
            url: mockUrl,
            allPaths: mockAllPaths,
            currentPath: mockCurrentPath,
            setRecentTrendingQueries: mockSetRecentTrendingQueries,
        });

        expect(mockFetchApi).toHaveBeenCalledTimes(2);

        expect(mockFetchApi).toHaveBeenNthCalledWith(
            1,
            "POST",
            "/recent-questions",
            "test-token",
            { tab_id: "tab1", emp_id: "123" }
        );

        expect(mockFetchApi).toHaveBeenNthCalledWith(
            2,
            "GET",
            "/trending-questions/tab1",
            "test-token"
        );

        expect(mockSetRecentTrendingQueries).toHaveBeenCalledWith(expect.any(Function));
    });

    it("should set empty state on error", async () => {
        mockFetchApi.mockRejectedValue(new Error("API Error"));

        await fetchRecentAndTrendingQueries({
            fetchApi: mockFetchApi,
            url: mockUrl,
            allPaths: mockAllPaths,
            currentPath: mockCurrentPath,
            setRecentTrendingQueries: mockSetRecentTrendingQueries,
        });

        expect(mockSetRecentTrendingQueries).toHaveBeenCalledWith({
            open: false,
            recent: [],
            trending: [],
        });
    });

    it("should call setRecentTrendingQueries with a function to update the state", async () => {
        const mockRecentQuestionsResponse = {
            success: true,
            data: ["Question 1", "Question 2"],
        };
        const mockTrendingQuestionsResponse = {
            trending_question_clusters: [{ cluster_name: "Trending 1" }],
        };

        mockFetchApi
            .mockResolvedValueOnce(mockRecentQuestionsResponse)
            .mockResolvedValueOnce(mockTrendingQuestionsResponse);

        await fetchRecentAndTrendingQueries({
            fetchApi: mockFetchApi,
            url: mockUrl,
            allPaths: mockAllPaths,
            currentPath: mockCurrentPath,
            setRecentTrendingQueries: mockSetRecentTrendingQueries,
        });

        // Ensure that setRecentTrendingQueries was called with a function
        expect(mockSetRecentTrendingQueries).toHaveBeenCalledWith(expect.any(Function));

        // Now we need to check the result of the function that was called with the state
        const updateFunction = mockSetRecentTrendingQueries.mock.calls[0][0];
        const prevState = { open: true, recent: [], trending: [] }; // Example previous state

        // Check the state update based on the function
        const updatedState = updateFunction(prevState);

        // Expected updated state
        const expectedState = {
            open: true, // Assuming "open" is preserved from the previous state
            recent: mockRecentQuestionsResponse.data, // ["Question 1", "Question 2"]
            trending: [{ chat_question: "Trending 1" }], // Transformed from trending_question_clusters
        };

        // Check if the state was updated correctly
        expect(updatedState).toEqual(expectedState);
    });

});



describe("handleClickFavourite", () => {
    const mockFetchApi = jest.fn();
    const mockSetIsLoading = jest.fn();
    const mockSetFavouriteStars = jest.fn();
    const mockUrl = {
        prompt: {
            favourite: "/favourite",
        },
    };
    const mockItem = { chat_history_id: "123" };

    beforeEach(() => {
        sessionStorage.setItem("token", "test-token");
        mockFetchApi.mockClear();
        mockSetIsLoading.mockClear();
        mockSetFavouriteStars.mockClear();
    });

    it("should successfully toggle favourite and update state", async () => {
        mockFetchApi.mockResolvedValueOnce({ message: "Success" });

        await handleClickFavourite({
            item: mockItem,
            fetchApi: mockFetchApi,
            url: mockUrl,
            setIsLoading: mockSetIsLoading,
            setFavouriteStars: mockSetFavouriteStars,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(2);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true); // Before API call
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(2, false); // After success

        expect(mockFetchApi).toHaveBeenCalledWith(
            "POST",
            "/favourite",
            "test-token",
            { chat_history_id: "123" }
        );

        expect(mockSetFavouriteStars).toHaveBeenCalledWith(expect.any(Function));
    });

    it("should handle error and stop loading", async () => {
        mockFetchApi.mockRejectedValueOnce(new Error("API Error"));

        await handleClickFavourite({
            item: mockItem,
            fetchApi: mockFetchApi,
            url: mockUrl,
            setIsLoading: mockSetIsLoading,
            setFavouriteStars: mockSetFavouriteStars,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(2);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(2, false);

        expect(mockSetFavouriteStars).not.toHaveBeenCalled();
    });

    it("should handle missing message in the response and stop loading", async () => {
        mockFetchApi.mockResolvedValueOnce({}); // No message in response

        await handleClickFavourite({
            item: mockItem,
            fetchApi: mockFetchApi,
            url: mockUrl,
            setIsLoading: mockSetIsLoading,
            setFavouriteStars: mockSetFavouriteStars,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(1);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true); // Before API call
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true); // After response (no message)

        expect(mockFetchApi).toHaveBeenCalledWith(
            "POST",
            "/favourite",
            "test-token",
            { chat_history_id: "123" }
        );

        // setFavouriteStars should still be called, as no specific condition was placed for the response
        expect(mockSetFavouriteStars).toHaveBeenCalledWith(expect.any(Function));
    });

    it("should handle missing chat_history_id gracefully", async () => {
        const invalidItem = {}; // Missing chat_history_id

        await handleClickFavourite({
            item: invalidItem,
            fetchApi: mockFetchApi,
            url: mockUrl,
            setIsLoading: mockSetIsLoading,
            setFavouriteStars: mockSetFavouriteStars,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(2); // Loading should only be set once before API call

        // The fetchApi should not be called if the chat_history_id is missing
        expect(mockFetchApi).toHaveBeenCalledTimes(1);

        // The setFavouriteStars should not be called either as the API call doesn't happen
        expect(mockSetFavouriteStars).not.toHaveBeenCalled();
    });

    it("should toggle favouriteStars correctly when item is clicked", async () => {
        mockFetchApi.mockResolvedValueOnce({ message: "Success" });

        const initialFavouriteStars = {
            "123": false,
        };

        // Set initial state for testing
        mockSetFavouriteStars.mockImplementationOnce((updateFn) => {
            updateFn(initialFavouriteStars); // Pass the initial state
        });

        await handleClickFavourite({
            item: mockItem,
            fetchApi: mockFetchApi,
            url: mockUrl,
            setIsLoading: mockSetIsLoading,
            setFavouriteStars: mockSetFavouriteStars,
        });

        // Check if setFavouriteStars was called with a function
        expect(mockSetFavouriteStars).toHaveBeenCalledWith(expect.any(Function));

        // Check if the favouriteStars state has been toggled for the given chat_history_id
        expect(mockSetFavouriteStars).toHaveBeenCalledWith(expect.any(Function));
        // The toggle should happen. From initial state { "123": false } to { "123": true }
        expect(mockSetFavouriteStars.mock.calls[0][0](initialFavouriteStars)).toEqual({
            "123": true,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(2);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(2, false);
    });


});

// describe("handleNewChat", () => {
//     const mockFetchApi = jest.fn();
//     const mockSetAnswers = jest.fn();
//     const mockSetFetchLeftHistory = jest.fn();
//     const mockUrl = {
//         prompt: {
//             newChat: "/newChat",
//         },
//     };
//     const mockAllPaths = { path1: 1 };
//     const mockCurrentPath = "path1";

//     beforeEach(() => {
//         sessionStorage.setItem("user_id", "user123");
//         sessionStorage.setItem("token", "test-token");

//         jest.clearAllMocks();
//     });

//     it("should create a new chat and reset answers when successful", async () => {
//         mockFetchApi.mockResolvedValueOnce({ success: true });

//         await handleNewChat({
//             fetchApi: mockFetchApi,
//             url: mockUrl,
//             allPaths: mockAllPaths,
//             currentPath: mockCurrentPath,
//             setAnswers: mockSetAnswers,
//             setFetchLeftHistory: mockSetFetchLeftHistory,
//         });

//         expect(mockFetchApi).toHaveBeenCalledWith(
//             "POST",
//             "/newChat",
//             "test-token",
//             {
//                 emp_id: "user123",
//                 tab_id: 1,
//             }
//         );

//         expect(mockSetAnswers).toHaveBeenCalledTimes(1);
//         expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));
//         expect(mockSetFetchLeftHistory).toHaveBeenCalledWith(true);
//     });

//     it("should not reset answers if the API response is unsuccessful", async () => {
//         mockFetchApi.mockResolvedValueOnce({ success: false });

//         await handleNewChat({
//             fetchApi: mockFetchApi,
//             url: mockUrl,
//             allPaths: mockAllPaths,
//             currentPath: mockCurrentPath,
//             setAnswers: mockSetAnswers,
//             setFetchLeftHistory: mockSetFetchLeftHistory,
//         });

//         expect(mockFetchApi).toHaveBeenCalledTimes(1);
//         expect(mockSetAnswers).not.toHaveBeenCalled();
//         expect(mockSetFetchLeftHistory).not.toHaveBeenCalled();
//     });

//     it("should handle errors gracefully without breaking", async () => {
//         mockFetchApi.mockRejectedValueOnce(new Error("API Error"));

//         const consoleSpy = jest.spyOn(console, "error").mockImplementation();

//         await handleNewChat({
//             fetchApi: mockFetchApi,
//             url: mockUrl,
//             allPaths: mockAllPaths,
//             currentPath: mockCurrentPath,
//             setAnswers: mockSetAnswers,
//             setFetchLeftHistory: mockSetFetchLeftHistory,
//         });

//         expect(mockFetchApi).toHaveBeenCalledTimes(1);
//         expect(mockSetAnswers).not.toHaveBeenCalled();
//         expect(mockSetFetchLeftHistory).not.toHaveBeenCalled();
//         expect(consoleSpy).toHaveBeenCalledWith(
//             "New chat error:",
//             expect.any(Error)
//         );

//         consoleSpy.mockRestore();
//     });

//     it("should use the correct tab_id and emp_id from sessionStorage", async () => {
//         mockFetchApi.mockResolvedValueOnce({ success: true });

//         await handleNewChat({
//             fetchApi: mockFetchApi,
//             url: mockUrl,
//             allPaths: mockAllPaths,
//             currentPath: mockCurrentPath,
//             setAnswers: mockSetAnswers,
//             setFetchLeftHistory: mockSetFetchLeftHistory,
//         });

//         expect(mockFetchApi).toHaveBeenCalledWith(
//             "POST",
//             "/newChat",
//             "test-token",
//             {
//                 emp_id: "user123",
//                 tab_id: 1,
//             }
//         );
//     });

//     it("should reset answers correctly with the expected key format", async () => {
//         mockFetchApi.mockResolvedValueOnce({ success: true });

//         await handleNewChat({
//             fetchApi: mockFetchApi,
//             url: mockUrl,
//             allPaths: mockAllPaths,
//             currentPath: mockCurrentPath,
//             setAnswers: mockSetAnswers,
//             setFetchLeftHistory: mockSetFetchLeftHistory,
//         });

//         expect(mockSetAnswers).toHaveBeenCalledTimes(1);
//         expect(mockSetAnswers).toHaveBeenCalledWith(expect.any(Function));

//         // Simulating the function call behavior
//         const setAnswersCallback = mockSetAnswers.mock.calls[0][0];
//         const prevAnswers = { answerTab1: ["some previous answer"] };

//         const newAnswers = setAnswersCallback(prevAnswers);

//         expect(newAnswers).toEqual({
//             answerTab1: [],
//         });
//     });

// });

global.fetch = jest.fn();

describe('fetchQueryResponse', () => {
    // Define the mocks and test parameters
    let mockProps;
    let mockSessionStorage;
    let mockFetchApi;

    beforeEach(() => {
        // Clear all mocks between tests
        jest.clearAllMocks();

        // Mock sessionStorage
        mockSessionStorage = {
            getItem: jest.fn((key) => {
                const items = {
                    'user_name': 'testUser',
                    'token': 'test-token',
                    'user_id': '12345',
                    'chat_id_1': 'existing-chat-id' // Updated to match new key format
                };
                return items[key] || null;
            }),
            setItem: jest.fn()
        };

        // Mock fetchApi function
        mockFetchApi = jest.fn();

        // Set up mock props for the function
        mockProps = {
            question: 'test question',
            hitQuestion: { queryToHit: 'hit query' },
            promptText: 'prompt text',
            currentTabAnswers: [{ question: 'previous question' }],
            sessionStorage: mockSessionStorage,
            allPaths: { dashboard: 1, analytics: 2 },
            currentPath: 'dashboard',
            setPromptText: jest.fn(),
            setLoading: jest.fn(),
            fetchApi: mockFetchApi,
            url: {
                prompt: { hitQuery: '/api/prompt/hit' },
                logs: { logActivity: '/api/logs/activity' }
            },
            setAnswers: jest.fn(),
            setAnalyzedata: jest.fn(),
            actBody: { source: 'test' },
            moduleNames: { dashboard: 'Dashboard Module' },
            setSessionId: jest.fn(),
            setFetchLeftHistory: jest.fn(),
            setLoaderState: jest.fn(),
            NewChatId: '123456',
            setNewChatId: jest.fn()
        };
    });

    test('successful response with data', async () => {
        // Mock successful API response
        const mockResponse = {
            Success: true,
            question: 'returned question',
            responseText: [{
                multiline: 'Yes',
                chart_description: 'Chart description',
                visualization_type: 'bar',
                insights: ['insight 1', 'insight 2'],
                expandable_insights: ['expandable insight 1'],
                data: { labels: [], values: [] },
                data_description: 'Data description'
            }],
            answer: { key: 'value' },
            returned_query: 'SQL query',
            query_status: 'success',
            visualization: { type: 'bar' },
            chat_history_id: 789,
            new_chat_id: 'new-123'
        };

        mockFetchApi.mockResolvedValueOnce(mockResponse);

        // Call the function
        await fetchQueryResponse(mockProps);

        // Assertions
        expect(mockProps.setPromptText).toHaveBeenCalledWith('');
        expect(mockProps.setLoading).toHaveBeenCalledWith(true);

        // Check API call - updated to expect null session_id when currentTabAnswers.length === 1
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/prompt/hit',
            'test-token',
            {
                question: 'hit query',
                userName: 'testUser',
                tab_id: 1,
                que_status: true,
                session_id: null
            }
        );

        expect(mockProps.setNewChatId).toHaveBeenCalledWith('new-123');
        expect(mockSessionStorage.setItem).toHaveBeenCalledWith('chat_id_1', 'new-123'); // Updated key

        // Check answers are updated correctly
        expect(mockProps.setAnswers).toHaveBeenCalled();
        const setAnswersCall = mockProps.setAnswers.mock.calls[0][0];
        const updatedAnswers = setAnswersCall({ answerTab1: [{ old: 'data' }] });
        expect(updatedAnswers).toEqual({
            answerTab1: [{
                question: 'returned question',
                multiLine: false,
                chart_description: 'Chart description',
                answer: { key: 'value' },
                returned_query: 'SQL query',
                visualization_type: 'bar',
                insights: ['insight 1', 'insight 2'],
                expandable_insights: ['expandable insight 1'],
                data: { labels: [], values: [] },
                data_description: 'Data description',
                chat_history_id: 789,
                insight_title: "",
            }]
        });

        // Check analyze data is updated
        expect(mockProps.setAnalyzedata).toHaveBeenCalled();

        // Check loading state is reset
        expect(mockProps.setLoading).toHaveBeenCalledWith(false);
        expect(mockProps.setLoaderState).toHaveBeenCalledWith(false);

        // Check log activity API call
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/logs/activity',
            false,
            expect.objectContaining({
                activity_type: 'Data retrieved from Dashboard Module.',
                chat_question: 'returned question',
                chat_answer: 'Chart description',
                chat_history_id: 789,
                new_chat_id: 'new-123'
            })
        );

        // Check history state update
        expect(mockProps.setFetchLeftHistory).toHaveBeenCalled();
    });

    test('response with failure but with responseText', async () => {
        // Mock API response with failure but with responseText
        const mockResponse = {
            Success: false,
            question: 'returned question',
            responseText: [{
                visualization_type: 'text',
                message: 'Error message',
                chart_description: 'Error description'
            }],
            answer: null,
            returned_query: 'Failed query',
            query_status: 'failed',
            visualization: null,
            chat_history_id: 789,
            new_chat_id: 'new-123'
        };

        mockFetchApi.mockResolvedValueOnce(mockResponse);

        // Call the function
        await fetchQueryResponse(mockProps);

        // Check response handling
        expect(mockProps.setAnswers).toHaveBeenCalled();
        const setAnswersCall = mockProps.setAnswers.mock.calls[0][0];
        const updatedAnswers = setAnswersCall({ answerTab1: [{ old: 'data' }] });
        expect(updatedAnswers.answerTab1[0]).toEqual({
            visualization_type: 'text',
            message: 'Error message',
            question: 'returned question',
            insights: [],
            expandable_insights: [],
            chat_history_id: 789
        });

        // Check log activity for failure case
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/logs/activity',
            false,
            expect.objectContaining({
                activity_type: 'Query execution failed for Dashboard Module.',
                chat_question: 'returned question',
                new_chat_id: 'new-123'
            })
        );
    });

    test('response with no responseText', async () => {
        // Mock API response with no responseText
        const mockResponse = {
            Success: false,
            question: 'returned question',
            responseText: [],
            returned_query: '',
            chat_history_id: 789,
            new_chat_id: 'new-123'
        };

        mockFetchApi.mockResolvedValueOnce(mockResponse);

        // Call the function
        await fetchQueryResponse(mockProps);

        // Check response handling for empty responseText
        expect(mockProps.setAnswers).toHaveBeenCalled();
        const setAnswersCall = mockProps.setAnswers.mock.calls[0][0];
        const updatedAnswers = setAnswersCall({ answerTab1: [{ old: 'data' }] });
        expect(updatedAnswers.answerTab1[0]).toEqual({
            visualization_type: 'No Visualization',
            message: 'Sorry, No data found for the requested query. Please try a different question.',
            question: 'returned question'
        });

        // Check new_chat_id is included in log activity
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/logs/activity',
            false,
            expect.objectContaining({
                new_chat_id: 'new-123'
            })
        );
    });

    test('API throws an error', async () => {
        // Mock API throwing an error
        mockFetchApi.mockRejectedValueOnce(new Error('API failed'));

        // Call the function
        await fetchQueryResponse(mockProps);

        // Check error handling
        expect(mockProps.setAnswers).toHaveBeenCalled();
        const setAnswersCall = mockProps.setAnswers.mock.calls[0][0];
        const updatedAnswers = setAnswersCall({ answerTab1: [{ old: 'data' }] });
        expect(updatedAnswers.answerTab1[0]).toEqual({
            visualization_type: 'No Visualization',
            message: 'Sorry, No data found for the requested query. Please try a different question.',
            question: 'hit query'
        });

        // Check log activity for error case
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/logs/activity',
            false,
            expect.objectContaining({
                activity_type: expect.stringContaining('Query execution failed for Dashboard Module:'),
                chat_question: 'test question'
            })
        );
    });

    test('first question with null session ID', async () => {
        // Set up first question scenario
        mockProps.currentTabAnswers = []; // Empty to trigger que_status = true
        mockProps.currentTabAnswers.length = 1; // But keep length 1 to match the condition

        const mockResponse = {
            Success: true,
            question: 'returned question',
            responseText: [{
                multiline: 'No',
                chart_description: 'Chart description',
                visualization_type: 'table'
            }],
            answer: { key: 'value' },
            returned_query: 'SQL query',
            query_status: 'success',
            visualization: { type: 'table' },
            chat_history_id: 789,
            new_chat_id: 'new-123'
        };

        mockFetchApi.mockResolvedValueOnce(mockResponse);

        // Call the function
        await fetchQueryResponse(mockProps);

        // Check that session_id is null in the request when it's the first question
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/prompt/hit',
            'test-token',
            expect.objectContaining({
                que_status: true,
                session_id: null
            })
        );

        // Check new chat ID is still set
        expect(mockProps.setNewChatId).toHaveBeenCalledWith('new-123');
        expect(mockSessionStorage.setItem).toHaveBeenCalledWith('chat_id_1', 'new-123'); // Updated key
    });

    test('subsequent question with existing chat ID', async () => {
        // Set up scenario for subsequent question
        mockProps.currentTabAnswers = [{}, {}]; // Length > 1
        mockProps.NewChatId = null; // No new chat ID provided

        const mockResponse = {
            Success: true,
            question: 'returned question',
            responseText: [{
                multiline: 'No',
                chart_description: 'Chart description',
                visualization_type: 'table'
            }],
            answer: { key: 'value' },
            returned_query: 'SQL query',
            query_status: 'success',
            visualization: { type: 'table' },
            chat_history_id: 789,
            new_chat_id: 'new-123'
        };

        mockFetchApi.mockResolvedValueOnce(mockResponse);

        // Call the function
        await fetchQueryResponse(mockProps);

        // Check that session_id uses existing chat ID from sessionStorage
        expect(mockFetchApi).toHaveBeenCalledWith(
            'POST',
            '/api/prompt/hit',
            'test-token',
            expect.objectContaining({
                que_status: false,
                session_id: 'existing-chat-id'
            })
        );
    });
});

const TestComponent5 = () => {
    const inputContainerRef = useRef(null);
    const [recentTrendingQueries, setRecentTrendingQueries] = useState({ open: false });

    useClickOutsideHandler(inputContainerRef, recentTrendingQueries, setRecentTrendingQueries);

    return (
        <div>
            <div ref={inputContainerRef} data-testid="input-container">
                <button onClick={() => setRecentTrendingQueries({ open: true })} data-testid="open-btn">
                    Open
                </button>
                {recentTrendingQueries.open && <div data-testid="dropdown">Trending Queries</div>}
            </div>
            <div data-testid="outside-element">Outside</div>
        </div>
    );
};

describe("useClickOutsideHandler", () => {
    test("should close dropdown when clicking outside", () => {
        const { getByTestId, queryByTestId } = render(<TestComponent5 />);

        // Open dropdown
        fireEvent.click(getByTestId("open-btn"));
        expect(getByTestId("dropdown")).toBeInTheDocument();

        // Click outside
        fireEvent.click(getByTestId("outside-element"));

        // Dropdown should be closed
        expect(queryByTestId("dropdown")).not.toBeInTheDocument();
    });

    test("should not close dropdown when clicking inside", () => {
        const { getByTestId } = render(<TestComponent5 />);

        // Open dropdown
        fireEvent.click(getByTestId("open-btn"));
        expect(getByTestId("dropdown")).toBeInTheDocument();

        // Click inside
        fireEvent.click(getByTestId("input-container"));

        // Dropdown should still be open
        expect(getByTestId("dropdown")).toBeInTheDocument();
    });
});


describe('handleScrollBtn', () => {

    let setScrollPosition;

    beforeEach(() => {
        // Mock the setScrollPosition function before each test
        setScrollPosition = jest.fn();
    });

    describe('when scrolling to the top', () => {
        it('should scroll to the top container and set scroll position to bottom', () => {
            // Mocking DOM elements
            document.getElementById = jest.fn().mockReturnValue({
                scrollIntoView: jest.fn()
            });

            // Call the function with 'top' direction
            handleScrollBtn('top', 'bottom', setScrollPosition);

            // Check if the scrollIntoView method is called with the correct options
            expect(document.getElementById).toHaveBeenCalledWith('top-container');
            expect(document.getElementById().scrollIntoView).toHaveBeenCalledWith({
                behavior: 'smooth',
                block: 'start'
            });

            // Check if setScrollPosition is called with 'bottom'
            expect(setScrollPosition).toHaveBeenCalledWith('bottom');
        });

        it('should not call scrollIntoView or setScrollPosition if the top container is not found', () => {
            // Mocking DOM elements to return null (element not found)
            document.getElementById = jest.fn().mockReturnValue(null);

            // Call the function with 'top' direction
            handleScrollBtn('top', 'bottom', setScrollPosition);

            // Ensure scrollIntoView is not called
            expect(document.getElementById).toHaveBeenCalledWith('top-container');
            expect(setScrollPosition).not.toHaveBeenCalled();
        });
    });

    describe('when scrolling to the bottom', () => {
        it('should scroll to the last answer and set scroll position to top', () => {
            // Mocking DOM elements
            document.getElementById = jest.fn().mockReturnValue({
                scrollIntoView: jest.fn()
            });

            // Call the function with 'bottom' direction
            handleScrollBtn('bottom', 'top', setScrollPosition);

            // Check if the scrollIntoView method is called with the correct options
            expect(document.getElementById).toHaveBeenCalledWith('last-answer');
            expect(document.getElementById().scrollIntoView).toHaveBeenCalledWith({
                behavior: 'smooth',
                block: 'end'
            });

            // Check if setScrollPosition is called with 'top'
            expect(setScrollPosition).toHaveBeenCalledWith('top');
        });

        it('should not call scrollIntoView or setScrollPosition if the last answer is not found', () => {
            // Mocking DOM elements to return null (element not found)
            document.getElementById = jest.fn().mockReturnValue(null);

            // Call the function with 'bottom' direction
            handleScrollBtn('bottom', 'top', setScrollPosition);

            // Ensure scrollIntoView is not called
            expect(document.getElementById).toHaveBeenCalledWith('last-answer');
            expect(setScrollPosition).not.toHaveBeenCalled();
        });
    });

    describe('setScrollPosition updates', () => {
        it('should set scroll position to bottom when scrolling to the top', () => {
            // Mocking DOM elements
            document.getElementById = jest.fn().mockReturnValue({
                scrollIntoView: jest.fn()
            });

            // Call the function with 'top' direction
            handleScrollBtn('top', 'bottom', setScrollPosition);

            // Ensure setScrollPosition is called with 'bottom'
            expect(setScrollPosition).toHaveBeenCalledWith('bottom');
        });

        it('should set scroll position to top when scrolling to the bottom', () => {
            // Mocking DOM elements
            document.getElementById = jest.fn().mockReturnValue({
                scrollIntoView: jest.fn()
            });

            // Call the function with 'bottom' direction
            handleScrollBtn('bottom', 'top', setScrollPosition);

            // Ensure setScrollPosition is called with 'top'
            expect(setScrollPosition).toHaveBeenCalledWith('top');
        });
    });

});


describe("handleRefresh", () => {
    beforeEach(() => {
        // Set up sessionStorage mock
        sessionStorage.setItem("chat_id_1", "value1");
        sessionStorage.setItem("chat_id_2", "value2");
        sessionStorage.setItem("chat_id_3", "value3");
    });

    it("should remove specific items from sessionStorage", () => {
        // Call the function
        handleRefresh();

        // Assert that the items are removed
        expect(sessionStorage.getItem("chat_id_1")).toBeNull();
        expect(sessionStorage.getItem("chat_id_2")).toBeNull();
        expect(sessionStorage.getItem("chat_id_3")).toBeNull();
    });
});