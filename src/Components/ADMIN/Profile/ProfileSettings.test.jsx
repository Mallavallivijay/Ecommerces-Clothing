// src/Components/ADMIN/Profile/ProfileSettings.test.jsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { expect, afterEach, describe, beforeEach, vi, it } from 'vitest';
import ProfileSetting from './ProfileSettings';
import axiosInstance from '../../../Components/Services/axiosInstance';
import toast from 'react-hot-toast';
vi.mock('../../Services/axiosInstance');

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),     
  },
}));


describe('ProfileSetting Component', () => {
  const mockProfile = {
    businessName: 'Test Corp',
    contactNumber: '1234567890',
    mailId: 'test@example.com',
    address: '123 Main St',
    instagram: 'https://instagram.com/test',
    facebook: 'https://facebook.com/test',
    youtube: 'https://youtube.com/test',
    whatsapp: 'https://wa.me/1234567890',
  };

  const mockLogoUrl = 'https://example.com/logo.png';

  beforeEach(() => {
    axiosInstance.get.mockImplementation((url) => {
      if (url === '/adminProfile/admin') {
        return Promise.resolve({ data: { data: mockProfile } });
      } else if (url === '/cloud/store-logo') {
        return Promise.resolve({ data: { data: mockLogoUrl } });
      }
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('loads test file', () => {
    expect(true).toBe(true);
  });

  it('renders and fetches profile data and logo', async () => {
    render(<ProfileSetting />);
    expect(await screen.findByDisplayValue('Test Corp')).toBeInTheDocument();
    expect(screen.getByDisplayValue('1234567890')).toBeInTheDocument();
    expect(screen.getByAltText('logo')).toHaveAttribute('src', mockLogoUrl);
  });

  it('updates input fields correctly', async () => {
    render(<ProfileSetting />);
    const businessInput = await screen.findByDisplayValue('Test Corp');
    fireEvent.change(businessInput, { target: { value: 'New Corp' } });
    expect(businessInput.value).toBe('New Corp');
  });

  it('opens and closes logo upload modal', async () => {
    render(<ProfileSetting />);
    const uploadBtn = await screen.findByText('Upload Logo');
    fireEvent.click(uploadBtn);
    expect(screen.getByText('Upload Profile Picture')).toBeInTheDocument();
    const cancelBtn = screen.getByText('Cancel');
    fireEvent.click(cancelBtn);
    await waitFor(() => {
      expect(screen.queryByText('Upload Profile Picture')).not.toBeInTheDocument();
    });
  });

  it('submits profile form successfully', async () => {
    axiosInstance.post.mockResolvedValue({ status: 200 });
    render(<ProfileSetting />);
    const saveBtn = await screen.findByText('Save');
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Profile fetched successfully');
    });
  });

  it('shows error on profile save failure', async () => {
    axiosInstance.post.mockRejectedValue(new Error('API error'));
    render(<ProfileSetting />);
    const saveBtn = await screen.findByText('Save');
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to save profile');
    });
  });
});
