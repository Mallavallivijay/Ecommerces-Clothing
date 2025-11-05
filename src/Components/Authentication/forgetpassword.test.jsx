import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import ForgotPassword from './ForgotPassword';
import axiosInstance from '../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import { MemoryRouter, useNavigate } from 'react-router-dom';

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

describe('ForgotPassword Component', () => {
  const mockNavigate = vi.fn();
  const mockLocalStorage = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    clear: vi.fn(),
  };

  beforeEach(() => {
    global.localStorage = mockLocalStorage;
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    axiosInstance.post.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    mockNavigate.mockReset();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Initial Rendering', () => {
    it('should render the forgot password form correctly', () => {
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );

      expect(screen.getByText('Forgot Password')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter Your Phonenumber with +91*')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    });

    it('should display the logo at the top', () => {
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );

      const logo = screen.getByAltText('Logo');
      expect(logo).toBeInTheDocument();
      expect(logo).toHaveAttribute('src', '/src/assets/Kamakhyalogo.png');
    });
  });

  describe('Phone Number Submission', () => {
    it('should show error when submitting empty phone number', async () => {
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Search' }));
      
      expect(axiosInstance.post).not.toHaveBeenCalled();
    });  
  });


});