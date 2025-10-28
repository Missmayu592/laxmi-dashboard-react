import '../index';
jest.mock('react-dom/client', () => ({
    createRoot: jest.fn(() => ({
        render: jest.fn(),
    })),
}));
describe('Index File', () => {
    test('renders the App component using ReactDOM.createRoot', () => {
        const rootDiv = document.createElement('div');
        document.body.appendChild(rootDiv);
        jest.spyOn(document, 'getElementById').mockReturnValue(rootDiv);
        require('../index');
    });
});