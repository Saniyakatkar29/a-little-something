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
    mocks.save.mockResolvedValue({ status: 'draft' })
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

    await waitFor(() => expect(mocks.seal).toHaveBeenCalledWith('capsule-secret', 'self'))
    expect(mocks.save.mock.invocationCallOrder[0]).toBeLessThan(mocks.seal.mock.invocationCallOrder[0])
  })
})
