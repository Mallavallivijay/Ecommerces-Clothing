// src/Components/Expenses/Expenses.test.jsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { expect, afterEach, describe, beforeEach, vi, it } from 'vitest';
import Expenses from './Expenses';
import toast from 'react-hot-toast';

// Correctly mock axiosInstance with spies for each method
vi.mock('../../Services/axiosInstance', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

// Import the mocked instance after mocking
import axiosInstance from '../../Services/axiosInstance';

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockExpenses = [
  {
    id: 1,
    expenseName: 'Travel',
    date: '2024-06-01',
    amount: 500,
    description: 'Bus ticket',
  },
  {
    id: 2,
    expenseName: 'Food',
    date: '2024-06-02',
    amount: 300,
    description: 'Lunch at restaurant',
  },
];

describe('Expenses Component', () => {
  beforeEach(() => {
    axiosInstance.get.mockResolvedValue({
      data: {
        expenses: mockExpenses,
        totalPages: 1,
      },
    });

    axiosInstance.post.mockResolvedValue({});
    axiosInstance.patch.mockResolvedValue({});
    axiosInstance.delete.mockResolvedValue({});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders expenses table with data', async () => {
    render(<Expenses />);
    expect(await screen.findByText('Travel')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
  });

  it('opens form on Create Expenses click', async () => {
    render(<Expenses />);
    fireEvent.click(screen.getByText(/create expenses/i));
    expect(await screen.findByText(/enter the expenses details/i)).toBeInTheDocument();
  });

  it('submits new expense successfully', async () => {
    render(<Expenses />);
    fireEvent.click(screen.getByText(/create expenses/i));

    fireEvent.change(screen.getByPlaceholderText(/type the expense name/i), {
      target: { value: 'Snacks' },
    });
    fireEvent.change(screen.getByPlaceholderText(/date/i), {
      target: { value: '2024-06-10' },
    });
    fireEvent.change(screen.getByPlaceholderText(/\u20b9/i), {
      target: { value: '100' },
    });
    fireEvent.change(screen.getByPlaceholderText(/1 - 100 characters/i), {
      target: { value: 'Evening snack' },
    });

    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => {
      expect(axiosInstance.post).toHaveBeenCalledWith('/expense/', {
        expenseName: 'Snacks',
        date: '2024-06-10',
        amount: 100,
        description: 'Evening snack',
      });
      expect(toast.success).toHaveBeenCalledWith('Expense added successfully.');
    });
  });

  it('edits an expense successfully', async () => {
    render(<Expenses />);

    const editButtons = await screen.findAllByTitle('Edit');
    fireEvent.click(editButtons[0]);

    const input = screen.getByPlaceholderText(/type the expense name/i);
    fireEvent.change(input, { target: { value: 'Updated Travel' } });

    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => {
      expect(axiosInstance.patch).toHaveBeenCalledWith('/expense/1', {
        expenseName: 'Updated Travel',
        date: '2024-06-01',
        amount: 500,
        description: 'Bus ticket',
      });
    });
  });

  it('deletes an expense', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<Expenses />);
    const deleteButtons = await screen.findAllByTitle('Delete');
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(axiosInstance.delete).toHaveBeenCalledWith('/expense/delete/1');
    });
  });
});
