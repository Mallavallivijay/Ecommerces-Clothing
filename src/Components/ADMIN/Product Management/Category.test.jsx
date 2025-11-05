import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Category from './Category';
import { vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

const mockCategories = [
  { id: 1, name: 'Sarees' },
  { id: 2, name: 'Kurtis' },
];

// ✅ Mock the axiosInstance
vi.mock('../../Services/axiosInstance', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: { data: mockCategories } })),
    post: vi.fn(() => Promise.resolve({ data: {} })),
    patch: vi.fn(() => Promise.resolve({ data: {} })),
    delete: vi.fn(() => Promise.resolve({ data: {} })),
  },
}));

describe('Category Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders categories on mount', async () => {
    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Sarees')).toBeInTheDocument();
      expect(screen.getByText('Kurtis')).toBeInTheDocument();
    });
  });

  test('adds a new category', async () => {
    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await screen.findByText('Sarees');

    const input = screen.getByPlaceholderText('Type category name here. . .');
    fireEvent.change(input, { target: { value: 'Lehengas' } });

    const addButton = screen.getByRole('button', { name: /Add Category/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Lehengas')).toBeInTheDocument();
    });
  });

  test('updates an existing category', async () => {
    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await screen.findByText('Sarees');

    const editButtons = screen.getAllByTitle('Edit');
    fireEvent.click(editButtons[0]); // Edit "Sarees"

    const input = screen.getByPlaceholderText('Type category name here. . .');
    expect(input.value).toBe('Sarees');

    fireEvent.change(input, { target: { value: 'Designer Sarees' } });

    const updateButton = screen.getByRole('button', { name: /Update Category/i });
    fireEvent.click(updateButton);

    await waitFor(() => {
      expect(screen.getByText('Designer Sarees')).toBeInTheDocument();
    });
  });

  test('deletes a category', async () => {
    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await screen.findByText('Kurtis');

    const deleteButtons = screen.getAllByTitle('Delete');
    fireEvent.click(deleteButtons[1]); // Delete "Kurtis"

    await waitFor(() => {
      expect(screen.queryByText('Kurtis')).not.toBeInTheDocument();
    });
  });

  test('shows error when category name is empty', async () => {
    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await screen.findByText('Sarees');

    const addButton = screen.getByRole('button', { name: /Add Category/i });
    fireEvent.click(addButton);

    expect(screen.getByText('Category name is required')).toBeInTheDocument();
  });

  test('shows error when category name already exists', async () => {
    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await screen.findByText('Sarees');

    const input = screen.getByPlaceholderText('Type category name here. . .');
    fireEvent.change(input, { target: { value: 'Sarees' } });

    const addButton = screen.getByRole('button', { name: /Add Category/i });
    fireEvent.click(addButton);

    expect(await screen.findByText('Category name already exists')).toBeInTheDocument();
  });

  test('handles API error when adding a category', async () => {
    const axiosMock = await import('../../Services/axiosInstance');
    axiosMock.default.post.mockRejectedValueOnce(new Error('Server error'));

    render(
      <MemoryRouter>
        <Category />
      </MemoryRouter>
    );

    await screen.findByText('Sarees');

    const input = screen.getByPlaceholderText('Type category name here. . .');
    fireEvent.change(input, { target: { value: 'New Category' } });

    const addButton = screen.getByRole('button', { name: /Add Category/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.queryByText('New Category')).not.toBeInTheDocument();
    });
  });
});
