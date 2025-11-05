import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CategorySidebar } from "./ProductsGrid";

describe("CategorySidebar Component", () => {
  const mockCategories = [
    { name: "Category A" },
    { name: "Category B" },
  ];

  const priceRange = [100, 1000];

it("renders all categories and highlights selected", () => {
  render(
    <CategorySidebar
      subCategories={mockCategories}
      priceRange={priceRange}
      onPriceChange={() => {}}
      onCategorySelect={() => {}}
      selectedCategory="Category A"
    />
  );

  const selectedItem = screen.getByText("Category A").closest("li");
  expect(selectedItem).toHaveClass("text-pink-600");
  expect(selectedItem).toHaveClass("font-medium");

  expect(screen.getByText("Category B")).toBeInTheDocument();
});


  it("calls onCategorySelect when a category is clicked", () => {
    const onCategorySelect = vi.fn();
    render(
      <CategorySidebar
        subCategories={mockCategories}
        priceRange={priceRange}
        onPriceChange={() => {}}
        onCategorySelect={onCategorySelect}
        selectedCategory={null}
      />
    );

    fireEvent.click(screen.getByText("Category B"));
    expect(onCategorySelect).toHaveBeenCalledWith("Category B");
  }); 
});
describe("CategorySidebar Component", () => {
  const mockCategories = [];
  const priceRange = [100, 500];

  it("renders and updates price range slider", () => {
  const onPriceChange = vi.fn();

  render(
    <CategorySidebar
      subCategories={[]}
      priceRange={[100, 500]}
      onPriceChange={onPriceChange}
      onCategorySelect={() => {}}
      selectedCategory={null}
    />
  );

  expect(screen.getByTestId("price-min")).toHaveTextContent("Rs. 100");
  expect(screen.getByTestId("price-max")).toHaveTextContent("Rs. 500");
});

});
