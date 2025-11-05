import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminLogin from './AdminLogin';
import axiosInstance from '../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import { MemoryRouter } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

// Mock external dependencies
vi.mock('../Services/axiosInstance');
vi.mock('react-hot-toast');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe('AdminLogin Component', () => {
  const mockNavigate = vi.fn();
  const mockLocalStorage = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    clear: vi.fn(),
  };

  beforeEach(() => {
    global.localStorage = mockLocalStorage;
    useNavigate.mockReturnValue(mockNavigate);
    axiosInstance.post.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    mockNavigate.mockReset();
    mockLocalStorage.setItem.mockReset();
  });

  // UI Rendering Tests
  describe('UI Rendering', () => {
    it('should render the admin login form correctly', () => {
      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      expect(screen.getByText('Admin Login')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter Your phonenumber')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
      expect(screen.getByText('Forgot password?')).toBeInTheDocument();
    });

    it('should display the logo at the top', () => {
      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      const logo = screen.getByAltText('Logo');
      expect(logo).toBeInTheDocument();
      expect(logo).toHaveAttribute('src', '/src/assets/Kamakhyalogo.png');
    });
  });

  // Form Interaction Tests
  describe('Form Interactions', () => {
    it('should update form data on input change', () => {
      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      const phoneInput = screen.getByPlaceholderText('Enter Your phonenumber');
      fireEvent.change(phoneInput, { target: { value: '9876543210' } });
      expect(phoneInput.value).toBe('9876543210');

      const passwordInput = screen.getByPlaceholderText('password');
      fireEvent.change(passwordInput, { target: { value: 'test123' } });
      expect(passwordInput.value).toBe('test123');
    });

  
  });

  // Login Functionality Tests
  describe('Login Functionality', () => {
    it('should handle successful login', async () => {
      const mockResponse = {
        status: 201,
        data: {
          data: {
            token: 'mock-token',
            role: 'admin',
            id: '123',
            phoneNumber: '+919876543210',
          },
        },
      };
      axiosInstance.post.mockResolvedValueOnce(mockResponse);

      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      // Fill out the form
      fireEvent.change(screen.getByPlaceholderText('Enter Your phonenumber'), {
        target: { value: '+919876543210' },
      });
      fireEvent.change(screen.getByPlaceholderText('password'), {
        target: { value: 'test@123' },
      });

      // Submit the form
      fireEvent.submit(screen.getByRole('form'));

      await waitFor(() => {
        expect(axiosInstance.post).toHaveBeenCalledWith('authentication/login', {
          phoneNumber: '+919876543210',
          password: 'test@123'
        });
        expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard');
        expect(localStorage.setItem).toHaveBeenCalledWith('phoneNumber', '+919876543210');
        expect(localStorage.setItem).toHaveBeenCalledWith('id', '123');
        expect(localStorage.setItem).toHaveBeenCalledWith('role', 'admin');
        expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-token');
        expect(toast.success).toHaveBeenCalledWith('Login successful!');
      });
    });

    it('should show loading state during submission', async () => {
      axiosInstance.post.mockImplementationOnce(
        () => new Promise((resolve) => setTimeout(() => resolve({}), 100))
      );

      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      // Fill out the form
      fireEvent.change(screen.getByPlaceholderText('Enter Your phonenumber'), {
        target: { value: '9876543210' },
      });
      fireEvent.change(screen.getByPlaceholderText('password'), {
        target: { value: 'test123' },
      });

      // Submit the form
      fireEvent.submit(screen.getByRole('form'));

      expect(screen.getByText('Logging in...')).toBeInTheDocument();
      expect(screen.getByText('Logging in...')).toBeDisabled();
    });

    it('should handle login failure', async () => {
      axiosInstance.post.mockRejectedValueOnce(new Error('Login failed'));

      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      // Fill out the form
      fireEvent.change(screen.getByPlaceholderText('Enter Your phonenumber'), {
        target: { value: '9876543210' },
      });
      fireEvent.change(screen.getByPlaceholderText('password'), {
        target: { value: 'wrongpassword' },
      });

      // Submit the form
      fireEvent.submit(screen.getByRole('form'));

      await waitFor(() => {
        expect(screen.getByText('Login failed. Please check your credentials.')).toBeInTheDocument();
        expect(toast.error).toHaveBeenCalledWith('Failed to load theme, using default.');
      });
    });
  });

  // Navigation Tests
  describe('Navigation', () => {
    it('should navigate to forgot password page', () => {
      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      const forgotPasswordLink = screen.getByText('Forgot password?');
      fireEvent.click(forgotPasswordLink);

      expect(mockNavigate).toHaveBeenCalledWith('/forgot-password');
    });

    it('should navigate to home page', () => {
      render(
        <MemoryRouter>
          <AdminLogin />
        </MemoryRouter>
      );

      const homeLink = screen.getByText('Click here');
      fireEvent.click(homeLink);

      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  // Edge Cases
 
});