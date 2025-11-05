import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { vi } from "vitest";
import BalanceSheet from "./BalanceSheet";
import axiosInstance from "../../Services/axiosInstance";

vi.mock("../../Services/axiosInstance", () => {
  const getMock = vi.fn((url) => {
    const pageMatch = url.match(/page=(\d+)/);
    const page = pageMatch ? Number(pageMatch[1]) : 0;
    return Promise.resolve({
      status: 200,
      data: {
        data: Array.from({ length: 10 }, (_, i) => ({
          totalIncome: 1000 + i + page * 10,
          totalExpense: 500 + i + page * 10,
          date: `2024-06-${25 - i - page * 10}`,
          netIncome: i % 2 === 0 ? 500 + i * 50 : -200 - i * 50,
        })),
        totalCount: 20,
      },
    });
  });
  return { default: { get: getMock } };
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("BalanceSheet", () => {
  it("renders the title and date filters", async () => {
    const { container } = render(<BalanceSheet />);
    await waitFor(() => {
      expect(screen.getByText(/Balance Sheet/i)).toBeInTheDocument();
      const dateInputs = container.querySelectorAll('input[type="date"]');
      expect(dateInputs.length).toBe(2);
    });
  });

  it("renders table headers", async () => {
    render(<BalanceSheet />);
    expect(await screen.findByText(/Total Income/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Expenses/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Date/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Profit \/ Loss/i)).toBeInTheDocument();
  });

  it("renders data rows with correct values and colors", async () => {
    render(<BalanceSheet />);
    expect(await screen.findByText("₹ 1000")).toBeInTheDocument();
    expect(screen.getByText("₹ 500")).toBeInTheDocument();
    expect(screen.getByText("2024-06-25")).toBeInTheDocument();
    const profit = await screen.findByText("+500");
    expect(profit).toHaveClass("text-green-600");
    const losses = await screen.findAllByText((content, element) =>
      /^-\d+/.test(content) && element.className.includes("text-red-600")
    );
    expect(losses.length).toBeGreaterThan(0);
  });

  it("shows empty state when no data", async () => {
    const axios = await import("../../Services/axiosInstance");
    axios.default.get.mockResolvedValueOnce({
      status: 200,
      data: { data: [], totalCount: 0 },
    });
    render(<BalanceSheet />);
    expect(await screen.findByText(/No data available/i)).toBeInTheDocument();
  });

  it("disables Prev button on first page and Next button on last page", async () => {
    render(<BalanceSheet />);
    await waitFor(() => {
      expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();
    });

    const prevBtn = screen.getByText(/Prev/i);
    const nextBtn = screen.getByText(/Next/i);

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    fireEvent.click(nextBtn);
    await waitFor(() => {
      expect(screen.getByText(/Page 2 of 2/)).toBeInTheDocument();
    });

    expect(prevBtn).not.toBeDisabled();
    expect(nextBtn).toBeDisabled();

    fireEvent.click(prevBtn);
    await waitFor(() => {
      expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();
    });

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();
  });

  it("calls fetchBalanceSheet when date filters change", async () => {
    const { container } = render(<BalanceSheet />);
    let dateInputs;
    await waitFor(() => {
      dateInputs = container.querySelectorAll('input[type="date"]');
      expect(dateInputs.length).toBe(2);
    });
    fireEvent.change(dateInputs[0], { target: { value: "2024-06-01" } });
    fireEvent.change(dateInputs[1], { target: { value: "2024-06-30" } });
    await waitFor(() => {
      expect(axiosInstance.get).toHaveBeenCalledTimes(3);
    });
  });

  it("pagination works: clicking Next and Prev changes page", async () => {
    render(<BalanceSheet />);
    await waitFor(() => {
      expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();
    });
    const nextBtn = screen.getByText(/Next/i);
    expect(nextBtn).not.toBeDisabled();
    fireEvent.click(nextBtn);
    await waitFor(() => {
      expect(screen.getByText(/Prev/i)).not.toBeDisabled();
    });
    const prevBtn = screen.getByText(/Prev/i);
    fireEvent.click(prevBtn);
    await waitFor(() => {
      expect(prevBtn).toBeDisabled();
    });
  });

  it("renders date inputs with empty initial value", async () => {
    render(<BalanceSheet />);
    await waitFor(() => {
      const dateInputs = screen.getAllByDisplayValue("");
      expect(dateInputs.length).toBe(2);
    });
  });

  it("renders profit and loss with correct sign and color", async () => {
    render(<BalanceSheet />);
    const positiveElements = await screen.findAllByText(/^\+\d+$/);
    const negativeElements = await screen.findAllByText(/^-\d+$/);
    expect(positiveElements.length).toBe(5); 
    expect(negativeElements.length).toBe(5);     positiveElements.forEach((element) => {
      expect(element).toHaveClass("text-green-600");
    });
    negativeElements.forEach((element) => {
      expect(element).toHaveClass("text-red-600");
    });
  });
});