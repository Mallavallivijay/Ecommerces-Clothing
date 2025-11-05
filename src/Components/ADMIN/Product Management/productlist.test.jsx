import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductList from './ProductList';
import axiosInstance from '../../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { FaPlus, FaRegCircleRight } from 'react-icons/fa';
import { MdAddChart } from 'react-icons/md';

// Mock external dependencies
vi.mock('../../Services/axiosInstance');
vi.mock('react-hot-toast');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});
vi.mock('react-icons/fa', () => ({
  FaPlus: () => <span>FaPlusIcon</span>,
  FaRegCircleRight: () => <span>FaRegCircleRightIcon</span>,
}));
vi.mock('react-icons/md', () => ({
  MdAddChart: () => <span>MdAddChartIcon</span>,
}));

describe('ProductList Component', () => {
  const mockNavigate = vi.fn();
  const mockProducts = [
    {
      id: '1',
      productName: 'Test Product 1',
      subCategoryName: 'Test Category',
      stockQuantity: 10,
      status: true,
      createdAt: '2023-01-01T00:00:00Z',
      imageUrl: 'test1.jpg',
      subCategoryId: 'cat1',
    },
    {
      id: '2',
      productName: 'Test Product 2',
      subCategoryName: 'Test Category 2',
      stockQuantity: 5,
      status: false,
      createdAt: '2023-01-02T00:00:00Z',
      imageUrl: 'test2.jpg',
      subCategoryId: 'cat2',
    },
  ];

  beforeEach(() => {
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    axiosInstance.get.mockReset();
    toast.error.mockReset();
    mockNavigate.mockReset();
  });

  describe('Initial Rendering', () => {
    it('should render the product list page correctly', () => {
      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { name: /Product/i })).toBeInTheDocument();
      expect(screen.getByText('Dashboard > Product List')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Add Product/ })).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Search product...')).toBeInTheDocument();
    });

    it('should fetch products on mount', async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: {
          data: mockProducts,
          totalCount: 2,
        },
      });

      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(axiosInstance.get).toHaveBeenCalledWith('product/getList?page=0&size=10');
        expect(screen.getByText('Test Product 1')).toBeInTheDocument();
        expect(screen.getByText('Test Product 2')).toBeInTheDocument();
      });
    });
  });

  describe('Product Table', () => {
    beforeEach(async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: {
          data: mockProducts,
          totalCount: 2,
        },
      });

      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      await screen.findByText('Test Product 1');
    });

    it('should display products in the table', () => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument();
      expect(screen.getByText('Test Category')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('should show "No products available" when empty', async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: {
          data: [],
          totalCount: 0,
        },
      });

      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('No products available')).toBeInTheDocument();
      });
    });

    it('should format dates correctly', () => {
      // Depending on locale, adjust this assertion
      expect(screen.getByText(/1\/1\/2023/)).toBeInTheDocument();
    });

    it('should show correct status styling', () => {
      const activeStatus = screen.getByText('Active');
      const inactiveStatus = screen.getByText('Inactive');

      expect(activeStatus).toHaveClass('text-green-600');
      expect(inactiveStatus).toHaveClass('text-red-600');
    });
  });

  describe('Navigation', () => {
    beforeEach(async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: {
          data: mockProducts,
          totalCount: 2,
        },
      });

      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      await screen.findByText('Test Product 1');
    });

    it('should navigate to add product page', () => {
      fireEvent.click(screen.getByRole('button', { name: /Add Product/ }));
      expect(mockNavigate).toHaveBeenCalledWith('/admin/addproduct');
    });

    it('should navigate to add products with state', () => {
      fireEvent.click(screen.getAllByText('MdAddChartIcon')[0]);
      expect(mockNavigate).toHaveBeenCalledWith('/admin/addproduct', {
        state: {
          productName: 'Test Product 1',
          productDescription: '',
          productCategory: 'Test Category',
          subCategoryId: 'cat1',
        },
      });
    });

    it('should navigate to view product details', () => {
const viewButton = screen.getAllByLabelText('View Product Details')[0]; // or [index] if multiple
      fireEvent.click(viewButton);
      expect(mockNavigate).toHaveBeenCalledWith('/admin/productdetails/view', {
        state: {
          productName: 'Test Product 1',
        },
      });
    });
  });

 

  describe('Error Handling', () => {
    it('should show error toast when product fetch fails', async () => {
      const errorMessage = 'Failed to fetch products';
      axiosInstance.get.mockRejectedValueOnce({
        response: { data: { message: errorMessage } },
      });

      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(errorMessage);
      });
    });

    it('should handle network errors with default message', async () => {
      axiosInstance.get.mockRejectedValueOnce(new Error('Network error'));

      render(
        <MemoryRouter>
          <ProductList />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Failed to fetch products');
      });
    });
  });
});