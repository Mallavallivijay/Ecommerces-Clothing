import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductsView from './ProductsView';
import axiosInstance from '../../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { Eye, Search, Trash2 } from 'lucide-react';

// Mock external dependencies
vi.mock('../../Services/axiosInstance');
vi.mock('react-hot-toast');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useLocation: vi.fn(),
    useNavigate: vi.fn(),
  };
});
vi.mock('lucide-react', () => ({
  ShoppingBag: () => <svg data-testid="ShoppingBag" />,
  Eye: () => <svg data-testid="Eye" />,
  Trash2: () => <svg data-testid="Trash2" />,
  Plus: () => <svg data-testid="Plus" />,
  Grid3X3: () => <svg data-testid="Grid3X3" />,
  List: () => <svg data-testid="List" />,
  TrendingUp: () => <svg data-testid="TrendingUp" />,
  Search: () => <svg data-testid="Search" />,
  // ...add any other icons you use
}));
vi.mock('../../BackButton', () => ({
  default: () => <button data-testid="back-button">Back</button>,
}));

describe('ProductsView Component', () => {
  const mockNavigate = vi.fn();
  const mockLocation = {
    state: {
      productName: 'Test Product'
    }
  };
  const mockProducts = [
    {
      productId: '1',
      productName: 'Test Product 1',
      color: 'Red',
      subCategoryName: 'Category 1',
      size: 'M',
      weave: 'Plain',
      price: 1000,
      stockQuantity: 10
    },
    {
      productId: '2',
      productName: 'Test Product 2',
      color: 'Blue',
      subCategoryName: 'Category 2',
      size: 'L',
      weave: 'Twill',
      price: 1500,
      stockQuantity: 5
    }
  ];

  beforeEach(() => {
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useLocation).mockReturnValue(mockLocation);
    axiosInstance.get.mockReset();
    axiosInstance.delete.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    mockNavigate.mockReset();
    window.confirm = vi.fn(() => true);
  });

  describe('Initial Rendering and Data Fetching', () => {
    it('should fetch and display products on mount', async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: { data: mockProducts }
      });

      render(
        <MemoryRouter>
          <ProductsView />
        </MemoryRouter>
      );

      // Loading state
      // expect(screen.getByTestId('back-button')).toBeInTheDocument();

      await waitFor(() => {
        expect(axiosInstance.get).toHaveBeenCalledWith(
          'product/Test%20Product'
        );
        expect(screen.getByText('Test Product 1')).toBeInTheDocument();
        expect(screen.getByText('Test Product 2')).toBeInTheDocument();
      });
    });

    it('should show loading state while fetching data', async () => {
      axiosInstance.get.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({}), 100))
      );

      render(
        <MemoryRouter>
          <ProductsView />
        </MemoryRouter>
      );

      // expect(screen.getByTestId('back-button')).toBeInTheDocument();
      await waitFor(() => {
        expect(axiosInstance.get).toHaveBeenCalled();
      });
    });

    it('should show error message when fetch fails', async () => {
      axiosInstance.get.mockRejectedValueOnce({
        response: { data: { message: 'Fetch error' } }
      });

      render(
        <MemoryRouter>
          <ProductsView />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Fetch error');
      });
    });
  });

  describe('Product Interactions', () => {
    beforeEach(async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: { data: mockProducts }
      });

      render(
        <MemoryRouter>
          <ProductsView />
        </MemoryRouter>
      );

      await screen.findByText('Test Product 1');
    });

    it('should navigate to view product page when view icon clicked', () => {
      const viewIcons = screen.getAllByTestId('eye-icon');
      fireEvent.click(viewIcons[0]);

      expect(mockNavigate).toHaveBeenCalledWith(
        '/admin/addproduct/1/view'
      );
    });

    it('should delete product when delete icon clicked', async () => {
      axiosInstance.delete.mockResolvedValueOnce({});
      axiosInstance.get.mockResolvedValueOnce({
        data: { data: [mockProducts[1]] } // Return remaining products
      });

      const deleteIcons = screen.getAllByTestId('trash-icon');
      fireEvent.click(deleteIcons[0]);

      await waitFor(() => {
        expect(window.confirm).toHaveBeenCalledWith(
          'Are you sure you want to delete this product?'
        );
        expect(axiosInstance.delete).toHaveBeenCalledWith(
          'product/1'
        );
        expect(toast.success).toHaveBeenCalledWith(
          'Product deleted successfully'
        );
        // Verify the product list is refreshed
        expect(axiosInstance.get).toHaveBeenCalledTimes(2);
      });
    });

    it('should show error when delete fails', async () => {
      axiosInstance.delete.mockRejectedValueOnce({
        response: { data: { message: 'Delete failed' } }
      });

      const deleteIcons = screen.getAllByTestId('trash-icon');
      fireEvent.click(deleteIcons[0]);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Delete failed');
      });
    });
  });

  describe('Search Functionality', () => {
    beforeEach(async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: { data: mockProducts }
      });

      render(
        <MemoryRouter>
          <ProductsView />
        </MemoryRouter>
      );

      await screen.findByText('Test Product 1');
    });

  it('should filter products by search term', () => {
      const searchInput = screen.getByPlaceholderText('Search products by name, color');
      fireEvent.change(searchInput, { target: { value: 'Red' } });

      expect(screen.getByText('Test Product 1')).toBeInTheDocument();
      expect(screen.queryByText('Test Product 2')).not.toBeInTheDocument();
    });

    it('should show no results message when no matches', () => {
      const searchInput = screen.getByPlaceholderText('Search products by name, color');
      fireEvent.change(searchInput, { target: { value: 'XYZ' } });

      expect(screen.queryByText('Test Product 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Test Product 2')).not.toBeInTheDocument();
      expect(screen.getByText('No products found')).toBeInTheDocument();
    });
  });

  describe('View Modes', () => {
    beforeEach(async () => {
      axiosInstance.get.mockResolvedValueOnce({
        data: { data: mockProducts }
      });

      render(
        <MemoryRouter>
          <ProductsView />
        </MemoryRouter>
      );

      await screen.findByText('Test Product 1');
    });

    // it('should display grid view by default', () => {
    //   expect(screen.getByText('Test Product 1').parentElement).toHaveClass('group');
    // });

    it('should switch to list view when clicked', () => {
      const listButton = screen.getByRole('button', { name: /list view/i });
      fireEvent.click(listButton);

      expect(screen.getByText('Test Product 1').parentElement).toHaveClass('flex-1');
    });
  });

});
