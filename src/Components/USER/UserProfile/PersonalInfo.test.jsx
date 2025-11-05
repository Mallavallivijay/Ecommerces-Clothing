import { render, screen } from '@testing-library/react';
import PersonalInfo from './PersonalInfo';
import axiosInstance from '../../Services/axiosInstance';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

// Mock axios
vi.mock('../../Services/axiosInstance');

const mockAddresses = [
  {
    addressId: 1,
    id: 1,
    firstName: 'Jane',
    lastName: 'Doe',
    phoneNumber: '9876543210',
    addressLine1: '123 Main St',
    addressLine2: 'Apt 101',
    city: 'Hyderabad',
    state: 'TS',
    postalCode: '500001',
    country: 'India',
    addressType: 'home',
    isDefault: true,
  },
];

// Define a wrapper with routing context
const Wrapper = ({ children }) => (
  <MemoryRouter initialEntries={['/personalinfo/my-address']}>
    <Routes>
      <Route path="/personalinfo/:section" element={children} />
    </Routes>
  </MemoryRouter>
);

describe('PersonalInfo Component (GET)', () => {
  beforeEach(() => {
    localStorage.setItem('id', '12345');
    axiosInstance.get.mockImplementation((url) => {
      if (url.includes('/addresses/addresses')) {
        return Promise.resolve({ data: { data: mockAddresses } });
      
      }
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders addresses using GET call', async () => {
    render(<PersonalInfo />, { wrapper: Wrapper });

    expect(await screen.findByText(/123 Main St/i)).toBeInTheDocument();
    expect(screen.getByText(/Hyderabad/i)).toBeInTheDocument();
    
  });
});