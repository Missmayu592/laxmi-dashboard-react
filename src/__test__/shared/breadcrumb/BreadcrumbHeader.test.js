import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import BreadcrumbHeader, { handleBack } from "../../../shared/breadcrumb/BreadcrumbHeader";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import ThemeContext from "../../../contexts/ThemeContext";
import MainContext from "../../../contexts/MainContext";



const testFavorites = (props) => {
    return render(
        <ThemeContext>
            <MainContext>
                <HashRouter>
                    <BreadcrumbHeader />
                </HashRouter>
            </MainContext>
        </ThemeContext>
    );
};

test("To test if Favorites is rendering without crash", () => {
    testFavorites();
});


describe("handleBack", () => {
    it("should navigate to the given backPath when provided", () => {
        const mockNavigate = jest.fn();
        const backPath = "/dashboard";

        handleBack(mockNavigate, backPath);

        expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });

    it("should navigate back (-1) when no backPath is provided", () => {
        const mockNavigate = jest.fn();

        handleBack(mockNavigate, "");

        expect(mockNavigate).toHaveBeenCalledWith(-1);
    });

    it("should navigate back (-1) when backPath is undefined", () => {
        const mockNavigate = jest.fn();

        handleBack(mockNavigate);

        expect(mockNavigate).toHaveBeenCalledWith(-1);
    });
});



describe("BreadcrumbHeader Component", () => {
    const mockNavigate = jest.fn();
    beforeEach(() => {
        useNavigate.mockReturnValue(mockNavigate);
    });
 
    afterEach(() => {
        jest.clearAllMocks();
    });
 
    test("renders the BreadcrumbHeader component with default props", () => {
        render(<BreadcrumbHeader />);
        expect(screen.queryByTestId("backPath")).not.toBeInTheDocument();
        expect(screen.queryByText(/>/)).not.toBeInTheDocument();
        expect(screen.queryByRole("heading")).not.toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
 
    test("calls handleBack with the correct path when the back button is clicked", () => {
        render(<BreadcrumbHeader backPath="/dashboard" />);
        const backButton = screen.getByTestId("backPath");
        fireEvent.click(backButton);
        expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
 
    test("calls handleBack with -1 when no backPath is provided", () => {
        handleBack(mockNavigate);
        expect(mockNavigate).toHaveBeenCalledWith(-1);
    });
 
    test("renders breadcrumbs when provided", () => {
        const breadcrumbs = ["Home", "Dashboard", "Settings"];
        render(<BreadcrumbHeader breadcrumbs={breadcrumbs} />);
        expect(screen.getByText("Home > Dashboard > Settings")).toBeInTheDocument();
    });
 
    test("renders the title when provided", () => {
        render(<BreadcrumbHeader title="Page Title" />);
        expect(screen.getByText("Page Title")).toBeInTheDocument();
    });
 
    test("renders the active module button when provided", () => {
        render(<BreadcrumbHeader activeModule="Active Module" />);
        expect(screen.getByRole("button", { name: "Active Module" })).toBeInTheDocument();
    });
});