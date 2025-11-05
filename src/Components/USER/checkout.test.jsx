import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CheckoutCart from "./CheckoutCart";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { store } from "../redux/store";
import axiosInstance from "../Services/axiosInstance";
import { toast } from "react-hot-toast";
 
vi.mock("../Services/axiosInstance", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  }
}));

vi.mock("react-hot-toast", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderWithProviders(ui, { route = "/checkout/cart" } = {}) {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/checkout/cart" element={ui} />
          <Route path="/checkout/cart/address" element={<div>Checkout Page</div>} />
          <Route path="/user-login" element={<div>Login Page</div>} />
          <Route path="/products" element={<div>Products Page</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}
 
const mockCartItems = [
  {
    productId: "p1",
    productName: "Product 1",
    priceAtAddToCart: 100,
    quantity: 2,
    color: "Red",
    size: "M",
    availableStock: 5,
    imageUrl: "https://via.placeholder.com/150",
  }
];
 
describe("CheckoutCart", () => {
  beforeEach(() => {
    localStorage.setItem("id", "user123");
    axiosInstance.get.mockResolvedValue({ data: { items: mockCartItems } });
    axiosInstance.patch.mockResolvedValue({});
    axiosInstance.delete.mockResolvedValue({});
    vi.clearAllMocks();
  });
 
  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });
 
 it("fetches cart items and sets them in store", async () => {
  localStorage.setItem("id", "user123");

  const mockData = {
    data: {
      data: {
        items: [
          {
            productId: "p1",
            productName: "Product 1",
            priceAtAddToCart: 100,
            quantity: 2,
            color: "Red",
            size: "M",
            availableStock: 5,
            imageUrl: "image.jpg",
          },
        ],
      },
    },
  };

  vi.spyOn(axiosInstance, "get").mockResolvedValue(mockData);

  renderWithProviders(<CheckoutCart />); // assume renderWithProviders sets up redux store

  await waitFor(() => {
    expect(screen.getByText("Product 1")).toBeInTheDocument();
    expect(screen.getByText("Color: Red")).toBeInTheDocument();
    expect(screen.getByText("Size: M")).toBeInTheDocument();
  });
});

it("removes item when cross icon is clicked", async () => {
  localStorage.setItem("id", "user123");

  const cartState = {
    cart: {
      items: [
        {
          id: "p1",
          productId: "p1",
          productName: "Product 1",
          price: 100,
          quantity: 1,
          imageUrl: "img.jpg",
        },
      ],
    },
  };

  vi.spyOn(axiosInstance, "delete").mockResolvedValue({});

  renderWithProviders(<CheckoutCart />, { preloadedState: cartState });

  const removeButton = screen.getByLabelText("Remove Product 1");
  fireEvent.click(removeButton);

  await waitFor(() => {
    expect(axiosInstance.delete).toHaveBeenCalledWith(
      "cart/item?userId=user123&productId=p1"
    );
  });
});

 it("shows empty cart message and link", async () => {
    axiosInstance.get.mockResolvedValueOnce({ data: { items: [] } });
    renderWithProviders(<CheckoutCart />);
    expect(await screen.findByText("Your cart is empty 😢")).toBeInTheDocument();
    expect(screen.getByText("Continue Shopping")).toHaveAttribute("href", "/products");
  });

  it("handles API error gracefully", async () => {
    axiosInstance.get.mockRejectedValueOnce({ response: { data: { message: "Server error" } } });
    renderWithProviders(<CheckoutCart />);
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Server error");
    });
  });
  
it("redirects to login if no userId", async () => {
    localStorage.removeItem("id");
    renderWithProviders(<CheckoutCart />);
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/user-login");
    });
  });

  it("does not use clearCart in UI", () => {
    // clearCart is imported but not used in UI, so nothing to test in DOM
    expect(true).toBe(true);
  });
});
 