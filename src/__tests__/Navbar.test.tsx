import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../lib/auth', () => ({
  useAuth: () => ({
    user: { displayName: 'Alice', xpTotal: 150, worldLevel: 'A' },
    login: vi.fn(),
    logout: vi.fn(),
    loading: false,
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('../lib/theme', () => ({
  useTheme: () => ({ isDark: false, toggleTheme: vi.fn(), theme: 'light' }),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import Navbar from '../components/Navbar'

describe('Navbar', () => {
  it('renders the brand link', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('Chinese Listening Lab')).toBeDefined()
  })

  it('shows Dashboard nav link', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('Dashboard')).toBeDefined()
  })

  it('shows Profile nav link', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('Profile')).toBeDefined()
  })

  it('shows XP count from user data', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    // displayXp starts as user.xpTotal = 150, rendered as "150 XP"
    expect(screen.getByText(/150\s*XP/)).toBeDefined()
  })

  it('shows user initial avatar', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('A')).toBeDefined()
  })

  it('renders theme toggle button', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByRole('button', { name: /switch to dark mode/i })).toBeDefined()
  })
})
