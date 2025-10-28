import { render } from "@testing-library/react";
import Favorites, { getFavorites, handleClickFavourite, handleSearch } from "../../../features/favorites/Favorites";
import ThemeContext from "../../../contexts/ThemeContext";
import MainContext from "../../../contexts/MainContext";
import { HashRouter } from "react-router-dom";
import { fetchApi } from "../../../shared/services/http/HttpMethod";
import { currentBackPath } from "../../../features/favorites/Favorites";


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

test("To test if Favorites is rendering without crash", () => {
    testFavorites();
});


jest.mock("../../../shared/services/http/HttpMethod", () => ({
    fetchApi: jest.fn(),
}));

describe("getFavorites", () => {
    const setIsLoading = jest.fn();
    const setFavList = jest.fn();
    const setFilteredFavList = jest.fn();
    const empId = "12345";

    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.setItem("token", "mock-token");
        sessionStorage.setItem("tabId", "1"); // Mocking tabId for filtering
    });

    it("should set filtered favorites when response is an array", async () => {
        const mockFavorites = [
            { id: 1, name: "Chat 1", tab_id: 1 },
            { id: 2, name: "Chat 2", tab_id: 2 },
        ];
        fetchApi.mockResolvedValue(mockFavorites);

        await getFavorites({ empId, setIsLoading, setFavList, setFilteredFavList });

        expect(setIsLoading).toHaveBeenNthCalledWith(1, true);
        expect(fetchApi).toHaveBeenCalledWith(
            "POST",
            expect.any(String),
            "mock-token",
            { emp_id: empId }
        );
        expect(setIsLoading).toHaveBeenNthCalledWith(2, false);
        expect(setFilteredFavList).toHaveBeenCalledWith([
            { id: 1, name: "Chat 1", tab_id: 1 },
        ]);
        expect(setFavList).not.toHaveBeenCalled();
    });

    it("should set empty lists when response is not an array", async () => {
        fetchApi.mockResolvedValue({ error: "Invalid response" });

        await getFavorites({ empId, setIsLoading, setFavList, setFilteredFavList });

        expect(setIsLoading).toHaveBeenNthCalledWith(1, true);
        expect(setIsLoading).toHaveBeenNthCalledWith(2, false);
        expect(setFavList).toHaveBeenCalledWith([]);
        expect(setFilteredFavList).toHaveBeenCalledWith([]);
    });

    it("should handle errors and set empty lists", async () => {
        fetchApi.mockRejectedValue(new Error("Network error"));

        await getFavorites({ empId, setIsLoading, setFavList, setFilteredFavList });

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
            value: "  ", // spaces only
            favList,
            setFilteredFavList,
            setSearchQuery,
        });

        expect(setSearchQuery).toHaveBeenCalledWith("  ");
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
    const mockUrl = {
        prompt: {
            favourite: "/favorite-endpoint",
        },
    };
    const mockToken = "test-token";
    const mockEmpId = "emp-123";
    const item = { chat_history_id: "123" };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should call fetchApi with correct arguments and update state", async () => {
        mockFetchApi.mockResolvedValueOnce({ success: true });

        await handleClickFavourite({
            item,
            fetchApi: mockFetchApi,
            url: mockUrl,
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
            "/favorite-endpoint",
            mockToken,
            { chat_history_id: "123" }
        );

        expect(mockSetIsFavorite).toHaveBeenCalledTimes(1);
        expect(mockSetIsFavorite).toHaveBeenCalledWith(expect.any(Function));

        expect(mockGetFavorites).toHaveBeenCalledTimes(1);
        expect(mockGetFavorites).toHaveBeenCalledWith({
            empId: mockEmpId,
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
            url: mockUrl,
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

beforeEach(() => {
    sessionStorage.clear();
});

describe('currentBackPath function', () => {
    it('should return "/main/prompt/loan-performance" when tabId is 1', () => {
        sessionStorage.setItem('tabId', '1');
        expect(currentBackPath()).toBe('/main/prompt/loan-performance');
    });

    it('should return "/main/prompt/customer-service" when tabId is 2', () => {
        sessionStorage.setItem('tabId', '2');
        expect(currentBackPath()).toBe('/main/prompt/customer-service');
    });

    it('should return "/main/prompt/bank-reconciliation" when tabId is 3', () => {
        sessionStorage.setItem('tabId', '3');
        expect(currentBackPath()).toBe('/main/prompt/bank-reconciliation');
    });

    it('should return undefined when tabId is not set', () => {
        expect(currentBackPath()).toBeUndefined();
    });

    it('should return undefined when tabId is not a valid value', () => {
        sessionStorage.setItem('tabId', '4');
        expect(currentBackPath()).toBeUndefined();
    });

    it('should return undefined when tabId is not a number', () => {
        sessionStorage.setItem('tabId', 'abc');
        expect(currentBackPath()).toBeUndefined();
    });

    it('should return undefined when tabId is null', () => {
        sessionStorage.setItem('tabId', null);
        expect(currentBackPath()).toBeUndefined();
    });
});