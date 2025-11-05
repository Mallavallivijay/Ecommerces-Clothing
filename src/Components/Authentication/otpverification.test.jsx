import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import OtpVerification from './OtpVerification';
import axiosInstance from '../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import { MemoryRouter, useLocation,useNavigate } from 'react-router-dom';

// Mock external dependencies
vi.mock('../Services/axiosInstance');
vi.mock('react-hot-toast');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useLocation: vi.fn(),
  };
});

describe('OtpVerification Component', () => {
  const mockNavigate = vi.fn();
  const mockLocation = {
    state: {
      phoneNumber: '9876543210'
    }
  };
  const mockLocalStorage = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    clear: vi.fn(),
  };

  beforeEach(() => {
    global.localStorage = mockLocalStorage;
    useLocation.mockReturnValue(mockLocation);
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    axiosInstance.post.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    mockNavigate.mockReset();
    mockLocalStorage.setItem.mockReset();
  });

  describe('UI Rendering', () => {
    it('should render the OTP verification form correctly', () => {
      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      expect(screen.getByText('Verify with OTP')).toBeInTheDocument();
      expect(screen.getByText('sent to your mobile number')).toBeInTheDocument();
      expect(screen.getByText('RESEND OTP')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Verify' })).toBeInTheDocument();
      
      // Verify 6 OTP input boxes
      const otpInputs = screen.getAllByRole('textbox');
      expect(otpInputs).toHaveLength(6);
    });

    it('should display the logo at the top', () => {
      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      const logo = screen.getByAltText('Logo');
      expect(logo).toBeInTheDocument();
      expect(logo).toHaveAttribute('src', '/src/assets/Kamakhyalogo.png');
    });
  });

  describe('OTP Input Handling', () => {
    it('should update OTP values when digits are entered', () => {
      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      const otpInputs = screen.getAllByRole('textbox');
      
      // Simulate entering '1' in first box
      fireEvent.change(otpInputs[0], { target: { value: '1' } });
      expect(otpInputs[0].value).toBe('1');
      
      // Simulate entering '2' in second box
      fireEvent.change(otpInputs[1], { target: { value: '2' } });
      expect(otpInputs[1].value).toBe('2');
    });

    it('should not accept non-numeric input', () => {
      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      const otpInputs = screen.getAllByRole('textbox');
      fireEvent.change(otpInputs[0], { target: { value: 'a' } });
      expect(otpInputs[0].value).toBe('');
    });

    it('should auto-focus next input when a digit is entered', () => {
      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      const otpInputs = screen.getAllByRole('textbox');
      fireEvent.change(otpInputs[0], { target: { value: '1' } });
      expect(document.activeElement).toBe(otpInputs[1]);
    });
  });

  describe('OTP Verification', () => {
    it('should verify OTP successfully', async () => {
      const mockResponse = {
        status: 200,
        data: {
          data: {
            token: 'mock-token',
            role: 'user',
            id: '123',
            userName: 'testuser'
          }
        }
      };
      axiosInstance.post.mockResolvedValueOnce(mockResponse);

      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      // Fill OTP
      const otpInputs = screen.getAllByRole('textbox');
      otpInputs.forEach((input, index) => {
        fireEvent.change(input, { target: { value: (index + 1).toString() } });
      });

      // Click verify button
      fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

      await waitFor(() => {
        expect(axiosInstance.post).toHaveBeenCalledWith(
          'userAuthentication/verify-user-otp',
          {
            phoneNumber: '9876543210',
            otp: '123456'
          }
        );
        expect(toast.success).toHaveBeenCalledWith('OTP verified successfully!');
        expect(localStorage.setItem).toHaveBeenCalledWith('phoneNumber', 'testuser');
        expect(localStorage.setItem).toHaveBeenCalledWith('id', '123');
        expect(localStorage.setItem).toHaveBeenCalledWith('role', 'user');
        expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-token');
        expect(mockNavigate).toHaveBeenCalledWith('/');
      });
    });

    it('should show error when OTP verification fails', async () => {
      const errorMessage = 'Invalid OTP';
      axiosInstance.post.mockRejectedValueOnce({
        response: { data: { message: errorMessage } }
      });

      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      // Fill OTP
      const otpInputs = screen.getAllByRole('textbox');
      otpInputs.forEach((input, index) => {
        fireEvent.change(input, { target: { value: (index + 1).toString() } });
      });

      // Click verify button
      fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(errorMessage);
      });
    });

    it('should show default error when no response from server', async () => {
      axiosInstance.post.mockRejectedValueOnce(new Error('Network error'));

      render(
        <MemoryRouter>
          <OtpVerification />
        </MemoryRouter>
      );

      // Fill OTP
      const otpInputs = screen.getAllByRole('textbox');
      otpInputs.forEach((input, index) => {
        fireEvent.change(input, { target: { value: (index + 1).toString() } });
      });

      // Click verify button
      fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('OTP verification failed.');
      });
    });
  });

//   describe('Edge Cases', () => {
//     it('should handle missing phone number in location state', () => {
//       useLocation.mockReturnValueOnce({ state: {} });

//       render(
//         <MemoryRouter>
//           <OtpVerification />
//         </MemoryRouter>
//       );

//       const otpInputs = screen.getAllByRole('textbox');
//       otpInputs.forEach((input, index) => {
//         fireEvent.change(input, { target: { value: (index + 1).toString() } });
//       });

//       fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

//       // Should still attempt verification with empty phone number
//       expect(axiosInstance.post).toHaveBeenCalledWith(
//         'userAuthentication/verify-user-otp',
//         {
//           phoneNumber: '',
//           otp: '123456'
//         }
//       );
//     });
//   });
});