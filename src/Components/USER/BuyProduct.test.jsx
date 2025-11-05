import { describe, it, vi, beforeEach, afterEach, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import BuyProduct from "./BuyProduct";
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from "../redux/store";
import axiosInstance from '../Services/axiosInstance';
import { toast } from 'react-hot-toast';

vi.mock('react-hot-toast', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock('../Services/axiosInstance', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const mockDispatch = vi.fn();

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: () => mockDispatch,
  };
});

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ productId: '1' }),
    useLocation: () => ({ state: null }),
    useNavigate: () => vi.fn(),
  };
});

describe('BuyProduct Component', () => {
  const productMock = {
    id: '1',
    name: 'Test Product',
    imgUrl: 'https://example.com/image.jpg',
    price: 100,
    categoryName: 'Test Category',
    subCategoryId: '10',
    description: 'A test product',
    estimatedDelivery: '3 Days',
    material: 'Cotton',
    color: 'Red',
    size: 'M',
  };

  const relatedProductsMock = [
    {
      id: '2',
      name: 'Related Product 1',
      imgUrl: 'https://example.com/image2.jpg',
      price: 120,
      categoryName: 'Test Category',
    },
  ];

  beforeEach(() => {
    axiosInstance.get.mockImplementation((url) => {
      if (url.includes('product/get')) {
        return Promise.resolve({ data: { data: productMock } });
      }
      if (url.includes('relatedProducts')) {
        return Promise.resolve({ data: { data: relatedProductsMock } });
      }
      return Promise.reject({ message: 'Unknown endpoint' });
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders product details correctly', async () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/buy-product/1']}>
          <Routes>
            <Route path="/buy-product/:productId" element={<BuyProduct />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/Loading product details/i)).toBeInTheDocument();

    await waitFor(() => {
  expect(screen.getAllByText(/Test Product/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/100/i)).toBeInTheDocument();
  expect(screen.getByText(/3 Days/i)).toBeInTheDocument();
});
  });

  it('handles API error and shows error toast', async () => {
    axiosInstance.get.mockRejectedValueOnce({
      response: { data: { message: 'Product not found' } },
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/buy-product/1']}>
          <Routes>
            <Route path="/buy-product/:productId" element={<BuyProduct />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Product not found');
      expect(screen.getByText('Product not found')).toBeInTheDocument();
    });
  });
});
