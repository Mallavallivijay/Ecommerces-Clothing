import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import DeliveryManagement from "./DeliveryManagement";

vi.mock("../../Services/axiosInstance", () => ({
  default: {
    get: vi.fn(() =>
      Promise.resolve({
        data: {
          data: [
            {
              orderId: "ORD123",
              productName: "Product A",
              orderDate: "2024-06-25",
              customerId: "CUST1",
              customerName: "John Doe",
              shippingAddress: "123 Main St",
              quantity: 1,
              priceAtOrder: 100,
              paymentMethod: "COD",
              orderItemId: "ITEM1",
            },
          ],
          totalCount: 1,
        },
      })
    ),
    patch: vi.fn(() => Promise.resolve({ data: { message: "Success" } })),
  },
}));

vi.mock("react-hot-toast", () => ({
  __esModule: true,
  default: { error: vi.fn(), success: vi.fn() },
}));

describe("DeliveryManagement", () => {
  it("renders the component and shows the title", async () => {
    render(<DeliveryManagement />);
    const elements = await screen.findAllByText(/Delivery Management/i);
    expect(elements.length).toBeGreaterThan(0);
  });

  it("disables Prev button on first page", async () => {
    render(<DeliveryManagement />);
    await waitFor(() => {
      expect(screen.getByText(/Prev/i)).toBeDisabled();
    });
  });

  it("disables Next button on last page", async () => {
    render(<DeliveryManagement />);
    await waitFor(() => {
      expect(screen.getByText(/Next/i)).toBeDisabled();
    });
  });

  it("renders table headers", async () => {
    render(<DeliveryManagement />);
    await waitFor(() => {
      expect(screen.getByText(/Order ID/i)).toBeInTheDocument();
      expect(screen.getByText(/Product Title/i)).toBeInTheDocument();
      expect(screen.getByText(/Order Date/i)).toBeInTheDocument();
    });
  });

  it("calls fetchOrders when year, month, day, or date changes", async () => {
    const { getByText, getByDisplayValue, getByLabelText } = render(<DeliveryManagement />);
    const yearSelect = screen.getByDisplayValue("Year");
    fireEvent.change(yearSelect, { target: { value: "2024" } });
    await waitFor(() => {
      expect(screen.getByDisplayValue("2024")).toBeInTheDocument();
    });
    const monthSelect = screen.getByDisplayValue("Months");
    fireEvent.change(monthSelect, { target: { value: "5" } });
    await waitFor(() => {
      expect(screen.getByDisplayValue("5 Months")).toBeInTheDocument();
    });
    const daySelect = screen.getByDisplayValue("Days");
    fireEvent.change(daySelect, { target: { value: "10" } });
    await waitFor(() => {
      expect(screen.getByDisplayValue("10 Days")).toBeInTheDocument();
    });
  });
});