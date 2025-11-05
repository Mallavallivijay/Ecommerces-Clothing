// AddAddress.test.jsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AddAddress from './AddAddress';
import { vi } from 'vitest';
import axiosInstance from '../../Services/axiosInstance';

vi.mock('../../Services/axiosInstance');

const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  ...vi.importActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('AddAddress Component', () => {
  beforeEach(() => {
    localStorage.setItem('id', '123');
    vi.clearAllMocks();
  });

  const setup = (props = {}) => {
    render(<AddAddress onSave={vi.fn()} {...props} />);
  };

  it('renders all required input fields', () => {
    setup();
    expect(screen.getByPlaceholderText('First Name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Last Name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Phone')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('House number and street name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Town / City')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('State')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Country')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Postal Code')).toBeInTheDocument();
  });

  it('shows phone number validation error', () => {
    setup();
    const phoneInput = screen.getByPlaceholderText('Phone');
    fireEvent.change(phoneInput, { target: { value: 'abc' } });
    expect(screen.getByText('Only numbers are allowed')).toBeInTheDocument();
  });

  it('submits new address successfully', async () => {
    const mockSave = vi.fn();
    axiosInstance.post.mockResolvedValueOnce({ data: { message: 'created' } });

    setup({ onSave: mockSave });

    fireEvent.change(screen.getByPlaceholderText('First Name'), { target: { value: 'John' } });
    fireEvent.change(screen.getByPlaceholderText('Last Name'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByPlaceholderText('Phone'), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByPlaceholderText('House number and street name'), { target: { value: '123 Street' } });
    fireEvent.change(screen.getByPlaceholderText('Town / City'), { target: { value: 'City' } });
    fireEvent.change(screen.getByPlaceholderText('State'), { target: { value: 'State' } });
    fireEvent.change(screen.getByPlaceholderText('Country'), { target: { value: 'Country' } });
    fireEvent.change(screen.getByPlaceholderText('Postal Code'), { target: { value: '123456' } });

    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalled();
    });
  });

  it('calls onCancel and navigates back on cancel click', () => {
    setup();
    fireEvent.click(screen.getByText('Cancel'));
    expect(mockNavigate).toHaveBeenCalledWith('/personalinfo/my-address');
  });
});
