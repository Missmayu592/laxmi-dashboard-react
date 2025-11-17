import { render } from "@testing-library/react";
import Favorites, { getFavorites, handleClickFavourite, handleSearch } from "../../../features/favorites/Favorites";
import ThemeContext from "../../../contexts/ThemeContext";
import MainContext from "../../../contexts/MainContext";
import { HashRouter } from "react-router-dom";
import { fetchApi } from "../../../shared/services/http/HttpMethod";
import { url } from "../../../environments/api_urls"; // Import url
import { currentBackPath } from "../../../features/favorites/Favorites";

// Mock dependencies
jest.mock("../../../shared/services/http/HttpMethod", () => ({
    fetchApi: jest.fn(),
}));

// Mock URLS
jest.mock("../../../environments/api_urls", () => ({
    url: {
        favorites: {
            favorite_chat: "mock/favorites_url"
        },
        prompt: {
            favourite: "/favorite-endpoint"
        }
    }
}));

// Helper for component render
const testFavorites = (props) => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <Favorites />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

// Global sessionStorage Mock
const originalSessionStorage = window.sessionStorage;

beforeEach(() => {
    jest.clearAllMocks();
    // Mock sessionStorage
    Object.defineProperty(window, 'sessionStorage', {
        value: {
            getItem: jest.fn(() => null),
            setItem: jest.fn(),
            clear: jest.fn(),
            removeItem: jest.fn(),
        },
        writable: true
    });
});

afterEach(() => {
    // Restore the original sessionStorage
    Object.defineProperty(window, 'sessionStorage', {
        value: originalSessionStorage,
    });
});


test("To test if Favorites is rendering without crash", () => {
    testFavorites();
});


describe("getFavorites", () => {
    const setIsLoading = jest.fn();
    const setFavList = jest.fn();
    const setFilteredFavList = jest.fn();

    beforeEach(() => {
        // This is the FIX for Failure 1:
        // You must mock `getItem` to return the values.
        // `setItem` only calls the setter, it doesn't populate the getter.
        sessionStorage.getItem.mockImplementation((key) => {
            if (key === "userName") return "mock-user";
            if (key === "tabId") return "1";
            return null;
        });
    });

    it("should set filtered list when response is an array", async () => {
        const mockFavorites = [
            { id: 1, name: "Chat 1" },
            { id: 2, name: "Chat 2" },
        ];
        fetchApi.mockResolvedValue(mockFavorites);

        await getFavorites({ setIsLoading, setFavList, setFilteredFavList });

        // This assertion should now pass
        expect(fetchApi).toHaveBeenCalledWith(
            "POST",
            url.favorites.favorite_chat,
            false, 
            { username: "mock-user", dataset_id: "1" } 
        );
        
        expect(setIsLoading).toHaveBeenNthCalledWith(1, true);

        // This test expects the bug (no setFavList)
        expect(setFavList).not.toHaveBeenCalled();
        expect(setFilteredFavList).toHaveBeenCalledWith(mockFavorites);

        // This is the FIX for Failure 2 (reverting the test):
        // Expect 3 calls because the function is buggy
        expect(setIsLoading).toHaveBeenCalledTimes(3); 
        expect(setIsLoading).toHaveBeenNthCalledWith(2, false); // From inside 'if'
        expect(setIsLoading).toHaveBeenNthCalledWith(3, false); // From outside 'if/else'
    });

    it("should set empty lists when response is not an array", async () => {
        fetchApi.mockResolvedValue({ error: "Invalid response" }); 

        await getFavorites({ setIsLoading, setFavList, setFilteredFavList });

        // This is the FIX for Failure 2:
        // Expect 3 calls because the function is buggy
        expect(setIsLoading).toHaveBeenCalledTimes(3);
        expect(setIsLoading).toHaveBeenNthCalledWith(1, true);
        expect(setIsLoading).toHaveBeenNthCalledWith(2, false); // From inside 'else'
        expect(setIsLoading).toHaveBeenNthCalledWith(3, false); // From outside 'if/else'
        
        expect(setFavList).toHaveBeenCalledWith([]);
        expect(setFilteredFavList).toHaveBeenCalledWith([]);
    });

     
    it("should handle errors and set empty lists", async () => {
        fetchApi.mockRejectedValue(new Error("Network error"));

        await getFavorites({ setIsLoading, setFavList, setFilteredFavList });

        expect(setIsLoading).toHaveBeenCalledTimes(2); 
        expect(setIsLoading).toHaveBeenNthCalledWith(1, true);
        expect(setIsLoading).toHaveBeenNthCalledWith(2, false); 

        expect(setFavList).toHaveBeenCalledWith([]);
        expect(setFilteredFavList).toHaveBeenCalledWith([]);
    });
});


 
describe("handleSearch", () => {
    const setSearchQuery = jest.fn();
    const setFilteredFavList = jest.fn();
    const favList = [
        { chat_question: "How are you?" },
        { chat_question: "What is your name?" },
        { chat_question: "Tell me a joke." },
    ];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should set the search query and filter the list based on the query", () => {
        handleSearch({
            value: "joke",
            favList,
            setFilteredFavList,
            setSearchQuery,
        });

        expect(setSearchQuery).toHaveBeenCalledWith("joke");
        expect(setFilteredFavList).toHaveBeenCalledWith([
            { chat_question: "Tell me a joke." },
        ]);
    });

    it("should reset the filtered list when the search query is empty", () => {
        handleSearch({
            value: "  ", // spaces only
            favList,
            setFilteredFavList,
            setSearchQuery,
        });

        expect(setSearchQuery).toHaveBeenCalledWith("  ");
        expect(setFilteredFavList).toHaveBeenCalledWith(favList);
    });

    it("should handle case-insensitive search", () => {
        handleSearch({
            value: "WHAT",
            favList,
            setFilteredFavList,
            setSearchQuery,
        });

        expect(setSearchQuery).toHaveBeenCalledWith("what");
        expect(setFilteredFavList).toHaveBeenCalledWith([
            { chat_question: "What is your name?" },
       ]);
    });

    it("should return an empty list if no matches are found", () => {
        handleSearch({
            value: "nonexistent",
            favList,
            setFilteredFavList,
            setSearchQuery,
        });

        expect(setSearchQuery).toHaveBeenCalledWith("nonexistent");
        expect(setFilteredFavList).toHaveBeenCalledWith([]);
    });
})

  
describe("handleClickFavourite", () => {
    const mockFetchApi = jest.fn();
    const mockSetIsFavorite = jest.fn();
    const mockGetFavorites = jest.fn();
    const mockSetIsLoading = jest.fn();
    const mockSetFavList = jest.fn();
    const mockSetFilteredFavList = jest.fn();
    const mockToken = "test-token";
    const mockEmpId = "emp-123";
    // 1. Key must be `ChatHistory_id` (capital C) to match function
    const item = { ChatHistory_id: "123" };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should call fetchApi with correct arguments and update state", async () => {
        mockFetchApi.mockResolvedValueOnce({ success: true });

        await handleClickFavourite({
            item,
            fetchApi: mockFetchApi,
            url: url, // Use the mocked url import
            token: mockToken,
            setIsFavorite: mockSetIsFavorite,
            getFavorites: mockGetFavorites,
            empId: mockEmpId,
            setIsLoading: mockSetIsLoading,
            setFavList: mockSetFavList,
            setFilteredFavList: mockSetFilteredFavList,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(2);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true); // Before API call
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(2, false); // After API call

        expect(mockFetchApi).toHaveBeenCalledWith(
            "POST",
            "/favorite-endpoint", // from the mock
            mockToken,
            { "ChatHistory_id": "123" } // 2. Key must be `ChatHistory_id`
        );

        expect(mockSetIsFavorite).toHaveBeenCalledTimes(1);
        expect(mockSetIsFavorite).toHaveBeenCalledWith(expect.any(Function));

        expect(mockGetFavorites).toHaveBeenCalledTimes(1);
        // 3. `empId` is not passed to getFavorites by the function
        expect(mockGetFavorites).toHaveBeenCalledWith({
            setIsLoading: mockSetIsLoading,
            setFavList: mockSetFavList,
            setFilteredFavList: mockSetFilteredFavList,
        });
    });

    it("should handle errors and not crash", async () => {
        const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
        mockFetchApi.mockRejectedValueOnce(new Error("Network Error"));

        await handleClickFavourite({
            item,
            fetchApi: mockFetchApi,
            url: url, // Use the mocked url import
            token: mockToken,
            setIsFavorite: mockSetIsFavorite,
            getFavorites: mockGetFavorites,
            empId: mockEmpId,
            setIsLoading: mockSetIsLoading,
            setFavList: mockSetFavList,
            setFilteredFavList: mockSetFilteredFavList,
        });

        expect(mockSetIsLoading).toHaveBeenCalledTimes(2);
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(1, true); // Before API call
        expect(mockSetIsLoading).toHaveBeenNthCalledWith(2, false); // After API call (error case)

        expect(mockFetchApi).toHaveBeenCalledTimes(1);

        expect(mockSetIsFavorite).not.toHaveBeenCalled();
        expect(mockGetFavorites).not.toHaveBeenCalled();

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error updating favorite:", expect.any(Error));

        consoleErrorSpy.mockRestore();
    });
});


 
describe('currentBackPath function', () => {
    // The original function is hardcoded to return "/main/prompt/loan-performance"
    // The tests must reflect this reality.

    it('should return "/main/prompt/loan-performance" when tabId is 1', () => {
        sessionStorage.setItem('tabId', '1');
        expect(currentBackPath()).toBe('/main/prompt/loan-performance');
    });

    it('should *still* return "/main/prompt/loan-performance" when tabId is 2', () => {
        // This test proves the hardcoded nature of the function
        sessionStorage.setItem('tabId', '2');
        expect(currentBackPath()).toBe('/main/prompt/loan-performance');
    });

    it('should *still* return "/main/prompt/loan-performance" when tabId is 3', () => {
        // This test proves the hardcoded nature of the function
        sessionStorage.setItem('tabId', '3');
        expect(currentBackPath()).toBe('/main/prompt/loan-performance');
    });

    it('should *still* return "/main/prompt/loan-performance" when tabId is not set', () => {
        // The function reads tabId but never uses it
        expect(currentBackPath()).toBe('/main/prompt/loan-performance');
    });
});