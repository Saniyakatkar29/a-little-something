import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import SaniyaLetters from '../pages/admin/SaniyaLetters.jsx'
import adminService from '../services/adminService.js'
import capsuleService from '../services/capsuleService.js'

vi.mock('../services/adminService.js', () => ({
  default: { listLettersToSaniya: vi.fn() },
}))

vi.mock('../services/capsuleService.js', () => ({
  default: {
    listSaniyaLetters: vi.fn(),
    adminOpenCapsule: vi.fn(),
  },
}))

vi.mock('../services/api.js', () => ({
  errorMessage: () => 'Could not open letter.',
}))

describe('SaniyaLetters', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    adminService.listLettersToSaniya.mockResolvedValue([
      {
        message_id: 'letter-1',
        recipient_name: 'Meera',
        title: 'A little thank you',
        content: 'You made this year brighter.',
        created_at: '2026-12-01T00:00:00Z',
      },
    ])
    capsuleService.listSaniyaLetters.mockResolvedValue([])
  })

  it('shows a direct letter in the typewriter view after opening its envelope', async () => {
    render(<SaniyaLetters />)

    const openButton = await screen.findByRole('button', { name: 'Open letter from Meera' })
    expect(screen.getByText('Meera')).toBeTruthy()
    fireEvent.click(openButton)

    expect(await screen.findByText('You made this year brighter.')).toBeTruthy()
    expect(screen.getByText('a little something · December 1, 2026')).toBeTruthy()
  })

  it('keeps sealed capsules closed and opens an unlocked capsule into the letter view', async () => {
    capsuleService.listSaniyaLetters.mockResolvedValue([
      {
        capsule_id: 'capsule-1',
        recipient_name: 'Riya',
        title: 'A note for later',
        created_at: '2025-12-01T00:00:00Z',
        unlock_at: '2099-12-01T00:00:00Z',
        status: 'sealed',
      },
      {
        capsule_id: 'capsule-2',
        recipient_name: 'Aarav',
        title: 'One more memory',
        created_at: '2025-12-01T00:00:00Z',
        unlock_at: '2020-12-01T00:00:00Z',
        status: 'opened',
      },
    ])
    capsuleService.adminOpenCapsule.mockResolvedValue({ content: 'Still cheering you on.' })

    render(<SaniyaLetters />)

    const sealed = await screen.findByRole('button', { name: /Letter from Riya is sealed/i })
    expect(sealed.disabled).toBe(true)
    const openButton = screen.getByRole('button', { name: 'Open letter from Aarav' })
    fireEvent.click(openButton)

    expect(await screen.findByText('Still cheering you on.')).toBeTruthy()
    await waitFor(() => expect(capsuleService.adminOpenCapsule).toHaveBeenCalledWith('capsule-2'))
  })
})
