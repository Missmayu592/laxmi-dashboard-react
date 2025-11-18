import React from "react";
import { renderHook } from "@testing-library/react";
import useTheme from "../../../../shared/hooks/use_theme/useTheme";
import { themeContext } from "../../../../contexts/ThemeContext";

describe("useTheme hook", () => {
  test("returns theme and toggleTheme from context", () => {
    const mockToggleTheme = jest.fn();

    const wrapper = ({ children }) => (
      <themeContext.Provider value={{ theme: "light", toggleTheme: mockToggleTheme }}>
        {children}
      </themeContext.Provider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.theme).toBe("light");
    expect(result.current.toggleTheme).toBe(mockToggleTheme);
  });

  test("calls toggleTheme when invoked", () => {
    const mockToggleTheme = jest.fn();

    const wrapper = ({ children }) => (
      <themeContext.Provider value={{ theme: "dark", toggleTheme: mockToggleTheme }}>
        {children}
      </themeContext.Provider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    result.current.toggleTheme();
    expect(mockToggleTheme).toHaveBeenCalledTimes(1);
  });
});
