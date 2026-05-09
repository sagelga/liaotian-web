import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const mockPathData = {
  currentWorld: 'A' as const,
  xpTotal: 150,
  xpForNextWorld: 350,
  lessons: [
    { id: 'lesson-1', topicName: 'Greetings and introductions', orderIndex: 1, isCompleted: true, isUnlocked: true },
    { id: 'lesson-2', topicName: 'Numbers, prices, and money', orderIndex: 2, isCompleted: false, isUnlocked: true },
    { id: 'lesson-3', topicName: 'Ordering food at a restaurant', orderIndex: 3, isCompleted: false, isUnlocked: false },
  ],
}

vi.mock('../lib/auth', () => ({
  useAuth: () => ({
    user: { displayName: 'Alice', xpTotal: 150, worldLevel: 'A' as const },
    login: vi.fn(),
    logout: vi.fn(),
    loading: false,
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('../lib/api', () => ({
  user: {
    path: vi.fn().mockResolvedValue(mockPathData),
    me: vi.fn(),
  },
  assessment: {},
  lessons: {},
}))

vi.mock('../components/Toast', () => ({
  useToast: () => ({ showToast: vi.fn(), toasts: [], dismissToast: vi.fn() }),
  ToastProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('../components/WorldUnlockModal', () => ({
  default: () => null,
}))

vi.mock('../components/Skeleton', () => ({
  LessonCardSkeleton: () => <div data-testid="skeleton" />,
}))

vi.mock('react-helmet-async', () => ({
  Helmet: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  HelmetProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import Dashboard from '../pages/Dashboard'

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows loading skeletons initially', () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>)
    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0)
  })

  it('renders lesson topic names after load', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('Greetings and introductions')).toBeDefined()
    })
    expect(screen.getByText('Numbers, prices, and money')).toBeDefined()
    expect(screen.getByText('Ordering food at a restaurant')).toBeDefined()
  })

  it('displays the world badge', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText(/World A/i)).toBeDefined()
    })
  })

  it('shows XP progress', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText(/150/)).toBeDefined()
    })
  })

  it('shows user display name', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeDefined()
    })
  })
})
