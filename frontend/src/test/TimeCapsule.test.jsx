import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const mocks = vi.hoisted(() => ({
  getStatus: vi.fn(),
  save: vi.fn(),
  seal: vi.fn(),
  open: vi.fn(),
  patch: vi.fn(),
  refreshUser: vi.fn(),
}))

vi.mock('../services/capsuleService.js', () => ({
  default: {
    getStatus: mocks.getStatus,
    save: mocks.save,
    seal: mocks.seal,
    open: mocks.open,
  },
}))

vi.mock('../services/api.js', () => ({
  default: { patch: mocks.patch },
  errorMessage: (error) => error?.message || 'Something went wrong.',
}))

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: { username: 'meera', email: 'meera@example.com' },
    refreshUser: mocks.refreshUser,
  }),
}))

import MyTimeCapsule from '../pages/recipient/MyTimeCapsule.jsx'

describe('MyTimeCapsule sealing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getStatus.mockResolvedValue({
      has_capsule: false,
      status: null,
      is_unlocked: false,
    })
    mocks.save.mockResolvedValue({ status: 'draft', capsule_id: 'capsule-1' })
    mocks.seal.mockResolvedValue({
      status: 'sealed',
      unlock_at: '2027-01-01T00:00:00Z',
    })
  })

  it('saves the current letter before sealing it', async () => {
    render(
      <MemoryRouter>
        <MyTimeCapsule />
      </MemoryRouter>,
    )

    const letter = await screen.findByLabelText('Your letter to your future self')
    fireEvent.change(letter, { target: { value: 'A note for future me.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Seal my letter' }))

    await waitFor(() => expect(mocks.save).toHaveBeenCalledWith({
      title: 'A Letter to My Future Self',
      content: 'A note for future me.',
      attachment_urls: [],
      capsule_type: 'self',
    }))

    fireEvent.change(screen.getByLabelText('Create a capsule password'), {
      target: { value: 'capsule-secret' },
    })
    fireEvent.change(screen.getByLabelText('Confirm capsule password'), {
      target: { value: 'capsule-secret' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Seal my capsule ♡' }))

    await waitFor(() => expect(mocks.seal).toHaveBeenCalledWith('capsule-secret', 'self', 'capsule-1'))
    expect(mocks.save.mock.invocationCallOrder[0]).toBeLessThan(mocks.seal.mock.invocationCallOrder[0])
  })

  it('renders each sealed capsule with its own countdown', async () => {
    mocks.getStatus.mockResolvedValue({
      has_capsule: true,
      capsules: [
        {
          capsule_id: 'capsule-1',
          title: 'First note',
          status: 'sealed',
          unlock_at: '2027-01-01T00:00:00Z',
          is_unlocked: false,
        },
        {
          capsule_id: 'capsule-2',
          title: 'Second note',
          status: 'sealed',
          unlock_at: '2028-01-01T00:00:00Z',
          is_unlocked: false,
        },
      ],
    })

    render(
      <MemoryRouter>
        <MyTimeCapsule />
      </MemoryRouter>,
    )

    expect(await screen.findByText('🔮 First note')).toBeTruthy()
    expect(screen.getByText('🔮 Second note')).toBeTruthy()
    expect(screen.getAllByRole('timer')).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: /add unlock date to google calendar/i })).toHaveLength(2)
  })
})
