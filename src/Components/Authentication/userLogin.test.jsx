import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import UserLogin from './UserLogin'
import axiosInstance from '../Services/axiosInstance'
import { toast } from 'react-hot-toast'
import { MemoryRouter } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'

// Mock external dependencies
vi.mock('../Services/axiosInstance')
vi.mock('react-hot-toast')
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

describe('UserLogin Component', () => {
  const mockNavigate = vi.fn()
  
  beforeEach(() => {
    useNavigate.mockReturnValue(mockNavigate)
    axiosInstance.post.mockReset()
    toast.error.mockReset()
    mockNavigate.mockReset()
  })

  it('renders the login form correctly', () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    expect(screen.getByText('Login or Sign In')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter Your phoneNumber*')).toBeInTheDocument()
    expect(screen.getByText('Continue')).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).toBeInTheDocument()
  })

  it('displays the logo at the top', () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const logo = screen.getByAltText('Logo')
    expect(logo).toBeInTheDocument()
    expect(logo).toHaveAttribute('src', '/src/assets/Kamakhyalogo.png')
  })

  it('only allows numeric input for phone number', () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const phoneInput = screen.getByPlaceholderText('Enter Your phoneNumber*')
    fireEvent.change(phoneInput, { target: { value: 'abc123!@#' } })
    expect(phoneInput.value).toBe('123')
  })

  it('limits phone number to 10 digits', () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const phoneInput = screen.getByPlaceholderText('Enter Your phoneNumber*')
    fireEvent.change(phoneInput, { target: { value: '123456789045' } })
    expect(phoneInput.value).toBe('1234567890')
  })

  it('shows error when continue is clicked without agreeing to terms', async () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const continueButton = screen.getByText('Continue')
    fireEvent.click(continueButton)
    
    expect(screen.getByText('Please agree to the terms and policies to continue.')).toBeInTheDocument()
    expect(axiosInstance.post).not.toHaveBeenCalled()
  })

  it('handles successful login for registered user', async () => {
    axiosInstance.post.mockResolvedValueOnce({
      data: { registered: true }
    })
    
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const phoneInput = screen.getByPlaceholderText('Enter Your phoneNumber*')
    fireEvent.change(phoneInput, { target: { value: '9876543210' } })
    
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    
    const continueButton = screen.getByText('Continue')
    fireEvent.click(continueButton)
    
    await waitFor(() => {
      expect(axiosInstance.post).toHaveBeenCalledWith('userAuthentication/userLogin', {
        phoneNumber: '9876543210'
      })
      expect(mockNavigate).toHaveBeenCalledWith('/otp-verification', {
        state: { phoneNumber: '9876543210' }
      })
    })
  })

  it('handles unregistered user by redirecting to registration', async () => {
    axiosInstance.post.mockResolvedValueOnce({
      data: { registered: false }
    })
    
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const phoneInput = screen.getByPlaceholderText('Enter Your phoneNumber*')
    fireEvent.change(phoneInput, { target: { value: '9876543210' } })
    
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    
    const continueButton = screen.getByText('Continue')
    fireEvent.click(continueButton)
    
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('You are not registered, please register first')
      expect(mockNavigate).toHaveBeenCalledWith('/user-registration', {
        state: { phoneNumber: '9876543210' }
      })
    })
  })

  it('handles API errors by showing toast message', async () => {
    const errorMessage = 'Network error'
    axiosInstance.post.mockRejectedValueOnce({
      response: { data: { message: errorMessage } }
    })
    
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const phoneInput = screen.getByPlaceholderText('Enter Your phoneNumber*')
    fireEvent.change(phoneInput, { target: { value: '9876543210' } })
    
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    
    const continueButton = screen.getByText('Continue')
    fireEvent.click(continueButton)
    
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(errorMessage)
    })
  })

  it('shows default error message when API error has no response', async () => {
    axiosInstance.post.mockRejectedValueOnce(new Error('Network error'))
    
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const phoneInput = screen.getByPlaceholderText('Enter Your phoneNumber*')
    fireEvent.change(phoneInput, { target: { value: '9876543210' } })
    
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    
    const continueButton = screen.getByText('Continue')
    fireEvent.click(continueButton)
    
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Something went wrong')
    })
  })

  it('hides checkbox error when user checks the checkbox after error', async () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    // First try without checking checkbox
    const continueButton = screen.getByText('Continue')
    fireEvent.click(continueButton)
    
    expect(screen.getByText('Please agree to the terms and policies to continue.')).toBeInTheDocument()
    
    // Then check the checkbox
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    
    expect(screen.queryByText('Please agree to the terms and policies to continue.')).not.toBeInTheDocument()
  })

  it('contains correct links to terms and policies', () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    expect(screen.getByText('Terms').closest('a')).toHaveAttribute('href', '/terms-of-use')
    expect(screen.getByText('Privacy Policy').closest('a')).toHaveAttribute('href', '/privacy-policy')
    expect(screen.getByText('Retrun & Refund Policy').closest('a')).toHaveAttribute('href', '/return-refund-policy')
  })

  it('has link to admin login', () => {
    render(
      <MemoryRouter>
        <UserLogin />
      </MemoryRouter>
    )
    
    const adminLink = screen.getByText('SignIn')
    expect(adminLink.closest('a')).toHaveAttribute('href', '/login/admin')
  })
})