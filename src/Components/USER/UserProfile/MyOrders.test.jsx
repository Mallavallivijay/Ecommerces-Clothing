import { describe, it, vi, beforeEach, afterEach, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import MyOrders from './MyOrders';
import axiosInstance from '../../Services/axiosInstance';
import toast from 'react-hot-toast';

// Mock localStorage
vi.stubGlobal('localStorage', {
  getItem: vi.fn(() => 'user123'), // mock user ID
  setItem: vi.fn(),
  removeItem: vi.fn(),
});

// Mock axios
vi.mock('../../Services/axiosInstance', () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('MyOrders Component', () => {
  const mockOrders = [
    {
      orderId: 'ORD123',
      orderDate: new Date().toISOString(),
      orderStatus: 'DELIVERED',
      amount: 299,
      productImage: 'https://via.placeholder.com/150',
      productName: 'Test Product',
      colour: 'blue',
      quantity: 1,
      paymentMethod: 'UPI',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially', () => {
    axiosInstance.get.mockReturnValue(new Promise(() => {})); // never resolves

    render(<MyOrders />);
    expect(screen.getByTestId('orders-loading')).toBeInTheDocument();
  });

  it('displays orders when fetch is successful', async () => {
    axiosInstance.get.mockResolvedValue({
      data: { data: mockOrders },
    });

    render(<MyOrders />);

    await waitFor(() => {
      expect(screen.getByText('Test Product')).toBeInTheDocument();
      expect(screen.getAllByText(/DELIVERED/i).length).toBeGreaterThan(0);
      expect(toast.success).toHaveBeenCalledWith('Orders fetched successfully');
    });
  });

  it('displays "No orders found" if order list is empty', async () => {
    axiosInstance.get.mockResolvedValue({
      data: { data: [] },
    });

    render(<MyOrders />);

    await waitFor(() => {
      expect(screen.getByText(/No orders found/i)).toBeInTheDocument();
    });
  });

  it('displays error message when API call fails', async () => {
    axiosInstance.get.mockRejectedValue({
      response: { data: { message: 'Fetch failed' } },
    });

    render(<MyOrders />);

    await waitFor(() => {
      expect(screen.getByText('Fetch failed')).toBeInTheDocument();
      expect(toast.error).toHaveBeenCalledWith('Fetch failed');
    });
  });
});
