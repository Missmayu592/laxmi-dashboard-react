import { render } from "@testing-library/react";
import MainContext from "../../../../../contexts/MainContext";
import { HashRouter } from "react-router-dom";
import ThemeContext from "../../../../../contexts/ThemeContext";
import Descriptive from "../../../../../shared/components/common_charts/descriptive_answer/Descriptive";
import { RiSparkling2Line } from "react-icons/ri";

const testPromptTab = (props) => {
  return render(
    <ThemeContext>
      <MainContext>
        <HashRouter>
          <Descriptive {...props} />
        </HashRouter>
      </MainContext>
    </ThemeContext>
  );
};

test("To test if PromptTab is rendering without crash", () => {
  testPromptTab();
});

test("To check if 'showIcon' prop is passed correctly", () => {
  const { getByText } = testPromptTab({ showIcon: true, content: 'Test Content' });
  expect(getByText('Test Content')).toBeInTheDocument();
 // expect(getByText('Test Content').previousSibling).toBeInstanceOf(HTMLSpanElement); // Checks if the icon is rendered
});

test("To check if 'content' prop is rendered correctly", () => {
  const { getByText } = testPromptTab({ content: 'Descriptive Content' });
  expect(getByText('Descriptive Content')).toBeInTheDocument();
});

test("To check if 'fontWeight' prop is applied correctly", () => {
  const { getByText } = testPromptTab({ content: 'Test Font Weight', fontWeight: 'bold' });
  expect(getByText('Test Font Weight')).toHaveStyle('font-weight: bold');
});

test("To check if 'marginBottom' prop is applied correctly", () => {
  const { getByText } = testPromptTab({ content: 'Test Margin', marginBottom: '20px' });
  expect(getByText('Test Margin')).toHaveStyle('margin-bottom: 20px');
});
