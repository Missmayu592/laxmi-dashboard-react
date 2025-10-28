import { fetchApi, POSTEXCELBLOB } from '../../../../shared/services/http/HttpMethod';

describe('fetchApi', () => {
    beforeEach(() => {
        // Mock the global fetch function
        global.fetch = jest.fn();
    });

    afterEach(() => {
        // Clean up mocks
        jest.clearAllMocks();
    });

    test('should call fetch with correct headers when no token or body is provided', async () => {
        const mockResponse = { success: true };
        global.fetch.mockResolvedValueOnce({
            json: jest.fn().mockResolvedValueOnce(mockResponse),
        });

        const result = await fetchApi('GET', 'https://example.com');

        expect(global.fetch).toHaveBeenCalledWith('https://example.com', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        expect(result).toEqual(mockResponse);
    });

    test('should call fetch with authorization header when token is provided', async () => {
        const mockResponse = { success: true };
        global.fetch.mockResolvedValueOnce({
            json: jest.fn().mockResolvedValueOnce(mockResponse),
        });

        const result = await fetchApi('POST', 'https://example.com', 'test-token');

        expect(global.fetch).toHaveBeenCalledWith('https://example.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer test-token',
            },
        });
        expect(result).toEqual(mockResponse);
    });

    test('should call fetch with body when body is provided', async () => {
        const mockResponse = { success: true };
        global.fetch.mockResolvedValueOnce({
            json: jest.fn().mockResolvedValueOnce(mockResponse),
        });

        const body = { key: 'value' };
        const result = await fetchApi('POST', 'https://example.com', null, body);

        expect(global.fetch).toHaveBeenCalledWith('https://example.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        expect(result).toEqual(mockResponse);
    });

    test('should call fetch with token and body when both are provided', async () => {
        const mockResponse = { success: true };
        global.fetch.mockResolvedValueOnce({
            json: jest.fn().mockResolvedValueOnce(mockResponse),
        });

        const body = { key: 'value' };
        const result = await fetchApi('PUT', 'https://example.com', 'test-token', body);

        expect(global.fetch).toHaveBeenCalledWith('https://example.com', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer test-token',
            },
            body: JSON.stringify(body),
        });
        expect(result).toEqual(mockResponse);
    });

    test('should handle fetch errors gracefully', async () => {
        global.fetch.mockRejectedValueOnce(new Error('Network error'));

        await expect(fetchApi('GET', 'https://example.com')).rejects.toThrow('Network error');
    });

    test('should handle invalid JSON response', async () => {
        global.fetch.mockResolvedValueOnce({
            json: jest.fn().mockRejectedValueOnce(new Error('Invalid JSON')),
        });

        await expect(fetchApi('GET', 'https://example.com')).rejects.toThrow('Invalid JSON');
    });
});


global.fetch = jest.fn();

describe("POSTEXCELBLOB", () => {
    const mockUrl = "https://mockapi.com/download";
    const mockToken = "mockToken123";
    const mockBody = { question: "Test Question", chart_description: "Test Chart" };

    afterEach(() => {
        jest.clearAllMocks();
    });

    test("should return a Blob on successful response", async () => {
        const mockBlob = new Blob(["mock data"], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

        fetch.mockResolvedValue({
            ok: true,
            blob: jest.fn().mockResolvedValue(mockBlob),
        });

        const result = await POSTEXCELBLOB(mockUrl, mockToken, mockBody);

        expect(fetch).toHaveBeenCalledWith(mockUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${mockToken}`,
            },
            body: JSON.stringify(mockBody),
        });

        expect(result).toBeInstanceOf(Blob);
    });

    test("should throw an error when response is not OK", async () => {
        fetch.mockResolvedValue({
            ok: false,
            status: 500,
        });

        await expect(POSTEXCELBLOB(mockUrl, mockToken, mockBody)).rejects.toThrow("HTTP error! Status: 500");

        expect(fetch).toHaveBeenCalledTimes(1);
    });

    test("should throw an error when fetch fails", async () => {
        fetch.mockRejectedValue(new Error("Network Error"));

        await expect(POSTEXCELBLOB(mockUrl, mockToken, mockBody)).rejects.toThrow("Network Error");

        expect(fetch).toHaveBeenCalledTimes(1);
    });
});
