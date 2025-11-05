import { render, screen, waitFor } from "@testing-library/react";
import { describe, vi, it, expect } from "vitest";
import Home from "./Home";
import axios from "axios";
import axiosInstance from "../Services/axiosInstance";
import { MemoryRouter } from "react-router-dom";

// ✅ Proper mocks
vi.mock("axios");
vi.mock("../Services/axiosInstance", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("Home Component", () => {
  it("fetches and displays banners and products", async () => {
    const mockBanners = [
      { imageUrl: "https://example.com/banner1.jpg" },
      { imageUrl: "https://example.com/banner2.jpg" },
    ];

    const mockProducts = [
      {
        productId: 101,
        productName: "Test Product 1",
        price: 250,
        subCategoryName: "Category A",
      },
      {
        productId: 102,
        productName: "Test Product 2",
        price: 450,
        subCategoryName: "Category B",
      },
    ];

    // ✅ Mock the banner API — BannerCarousel uses axios.get directly
    axios.get.mockImplementation((url) => {
      if (url.includes("banner")) {
        return Promise.resolve({ status: 200, data: { data: mockBanners } });
      }
      if (url.includes("product")) {
        return Promise.resolve({
          data: { data: mockProducts, totalCount: 2 },
        });
      }
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    // ✅ Wait for the banner to appear
    const banner = await screen.findByAltText("Banner 1");
    expect(banner).toHaveAttribute("src", mockBanners[0].imageUrl);

    // ✅ Wait for products to render
    for (const product of mockProducts) {
      expect(await screen.findByText(product.productName)).toBeInTheDocument();
    }

    // ✅ Pagination controls
    expect(screen.getByText(/Page 1 of/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeInTheDocument();
  });
});
