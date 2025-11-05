import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AddProduct from './AddProduct';
import axiosInstance from '../../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import { MemoryRouter, useLocation, useParams ,useNavigate} from 'react-router-dom';

// Mock external dependencies
vi.mock('../../Services/axiosInstance');
vi.mock('react-hot-toast');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useLocation: vi.fn(),
    useParams: vi.fn(),
  };
});

describe('AddProduct Component', () => {
  const mockNavigate = vi.fn();
  const mockLocation = { pathname: '/admin/addproduct', state: null };
  const mockParams = { productId: undefined };

  beforeEach(() => {
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useLocation).mockReturnValue(mockLocation);
    vi.mocked(useParams).mockReturnValue(mockParams);
    axiosInstance.get.mockReset();
    axiosInstance.post.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
  });

  describe('Create Mode Functionality', () => {
    it('should render in create mode by default', () => {
      render(
        <MemoryRouter>
          <AddProduct />
        </MemoryRouter>
      );

      expect(screen.getByText('Add Product')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save Product' })).toBeInTheDocument();
    });

    it('should fetch product categories on mount', async () => {
      const mockCategories = [
        { id: '1', name: 'Category 1' },
        { id: '2', name: 'Category 2' },
      ];
      axiosInstance.get.mockResolvedValueOnce({ data: { data: mockCategories } });

      render(
        <MemoryRouter>
          <AddProduct />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(axiosInstance.get).toHaveBeenCalledWith('subCategory/get');
        expect(screen.getByText('Select a category')).toBeInTheDocument();
      });
    }); 

    it('should show error when required fields are missing', async () => {
      render(
        <MemoryRouter>
          <AddProduct />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Save Product' }));

      expect(toast.error).toHaveBeenCalledWith(
        'Product title and category are required'
      );
    });  
  });
});