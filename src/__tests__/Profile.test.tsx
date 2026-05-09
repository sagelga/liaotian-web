import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../lib/auth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-1',
      email: 'alice@example.com',
      displayName: 'Alice',
      avatarUrl: null,
      worldLevel: 'A',
      xpTotal: 200,
      assessmentTakenAt: null,
      createdAt: 1700000000,
    },
    login: vi.fn(),
    logout: vi.fn(),
    loading: false,
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('../lib/api', () => ({
  user: {
    me: vi.fn().mockResolvedValue({
      id: 'user-1',
      email: 'alice@example.com',
      displayName: 'Alice',
      avatarUrl: null,
      worldLevel: 'A',
      xpTotal: 200,
      assessmentTakenAt: null,
      createdAt: 1700000000,
    }),
    path: vi.fn().mockResolvedValue({
      currentWorld: 'A',
      xpTotal: 200,
      xpForNextWorld: 300,
      lessons: [
        { id: 'lesson-1', topicName: 'Greetings', orderIndex: 1, isCompleted: true, isUnlocked: true },
        { id: 'lesson-2', topicName: 'Numbers', orderIndex: 2, isCompleted: false, isUnlocked: true },
      ],
    }),
  },
  assessment: {},
  lessons: {},
}))

vi.mock('../components/Toast', () => ({
  useToast: () => ({ showToast: vi.fn(), toasts: [], dismissToast: vi.fn() }),
  ToastProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('../components/Skeleton', () => ({
  StatCardSkeleton: () => <div data-testid="stat-skeleton" />,
}))

import Profile from '../pages/Profile'

describe('Profile page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows loading skeletons initially', () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    expect(screen.getAllByTestId('stat-skeleton').length).toBeGreaterThan(0)
  })

  it('renders profile heading', async () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeDefined()
    })
  })

  it('displays user name after load', async () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeDefined()
    })
  })

  it('displays user email', async () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('alice@example.com')).toBeDefined()
    })
  })

  it('displays world badge', async () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText(/World A — Beginner/i)).toBeDefined()
    })
  })

  it('displays stats grid labels', async () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('Lessons Completed')).toBeDefined()
      expect(screen.getByText('World Level')).toBeDefined()
      expect(screen.getByText('Current Level')).toBeDefined()
      expect(screen.getByText('Completion')).toBeDefined()
    })
  })

  it('shows sign out button', async () => {
    render(<MemoryRouter><Profile /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('Sign Out')).toBeDefined()
    })
  })
})
