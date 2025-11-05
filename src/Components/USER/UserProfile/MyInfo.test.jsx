// src/Components/User/MyInfo.test.jsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { expect, beforeEach, describe, afterEach } from 'vitest';
import MyInfo from './MyInfo';
import axiosInstance from '../../Services/axiosInstance';
import { vi, it } from 'vitest';
import toast from 'react-hot-toast';

vi.mock('../../Services/axiosInstance');
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('MyInfo Component', () => {
  const mockUserId = '12345';
  const mockUserData = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phoneNumber: '9876543210',
    address: '123 Main St',
  };

  beforeEach(() => {
    localStorage.setItem('id', mockUserId);
    axiosInstance.get.mockResolvedValue({ data: { data: mockUserData } });
  });

  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders and fetches user data correctly', async () => {
    render(<MyInfo />);
    expect(await screen.findByDisplayValue('John')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('9876543210')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123 Main St')).toBeInTheDocument();
  });

  it('updates input fields', async () => {
    render(<MyInfo />);
    const firstNameInput = await screen.findByDisplayValue('John');
    fireEvent.change(firstNameInput, { target: { value: 'Jane' } });
    expect(firstNameInput.value).toBe('Jane');
  });

  it('submits updated profile successfully', async () => {
    axiosInstance.patch.mockResolvedValue({ status: 200 });
    render(<MyInfo />);

    const saveBtn = await screen.findByText('Save');
    fireEvent.click(saveBtn);

    await waitFor(() => {
      // Log all calls for debugging
      // eslint-disable-next-line no-console
      console.log(axiosInstance.patch.mock.calls);
      expect(axiosInstance.patch).toHaveBeenCalledWith(
        expect.stringContaining(`/userProfile/${mockUserId}`),
        expect.any(Object)
      );
      expect(toast.success).toHaveBeenCalledWith('Profile updated successfully!');
    });
  });

  it('handles API failure on submit', async () => {
    axiosInstance.patch.mockRejectedValue(new Error('API Error'));
    render(<MyInfo />);

    const saveBtn = await screen.findByText('Save');
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to update profile.');
    });
  });
});
