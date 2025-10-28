jest.mock('../../environments/environment_constants', () => ({
    getBaseUrl: jest.fn()
}));

describe('URL configuration', () => {
    beforeEach(() => {
        jest.resetModules(); // Reset the module cache to reload the module with the mocked function.
        jest.clearAllMocks();
    });

    it('should generate correct URLs for the "dev" environment', () => {
        const { getBaseUrl } = require('../../environments/environment_constants');
        getBaseUrl.mockReturnValue('http://dev.example.com');

        // Dynamically import the module to apply the mocked base URL
        const { url: devUrl } = require('../../environments/api_urls');

        expect(devUrl.auth.login).toBe('http://dev.example.com/login/');
        expect(devUrl.prompt.hitQuery).toBe('http://dev.example.com/get_llm_ans/');
        expect(devUrl.prompt.getDefaultCharts).toBe('http://dev.example.com/get_default_insights');
        expect(devUrl.queries.addQuery).toBe('http://dev.example.com/add_question/');
        expect(devUrl.queries.getAllQueries).toBe('http://dev.example.com/get_all_questions/?tab_id=1');
        expect(devUrl.queries.editQuery).toBe('http://dev.example.com/update_question/');
        expect(devUrl.queries.deleteQuery).toBe('http://dev.example.com/delete_question/');
    });

    it('should generate correct URLs for the "prod" environment', () => {
        const { getBaseUrl } = require('../../environments/environment_constants');
        getBaseUrl.mockReturnValue('https://prod.example.com');

        // Dynamically import the module to apply the mocked base URL
        const { url: prodUrl } = require('../../environments/api_urls');

        expect(prodUrl.auth.login).toBe('https://prod.example.com/login/');
        expect(prodUrl.prompt.hitQuery).toBe('https://prod.example.com/get_llm_ans/');
        expect(prodUrl.prompt.getDefaultCharts).toBe('https://prod.example.com/get_default_insights');
        expect(prodUrl.queries.addQuery).toBe('https://prod.example.com/add_question/');
        expect(prodUrl.queries.getAllQueries).toBe('https://prod.example.com/get_all_questions/?tab_id=1');
        expect(prodUrl.queries.editQuery).toBe('https://prod.example.com/update_question/');
        expect(prodUrl.queries.deleteQuery).toBe('https://prod.example.com/delete_question/');
    });
});
