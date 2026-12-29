import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

const adminService = vi.hoisted(() => ({
  listUsers: vi.fn(),
  deleteUser: vi.fn(),
}))

vi.mock('../services/adminService.js', () => ({ default: adminService }))

import ManageFriends from '../pages/admin/ManageFriends.jsx'

describe('ManageFriends account deletion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    adminService.listUsers
      .mockResolvedValueOnce([{
        user_id: 'friend-1',
        display_name: 'Meera',
        username: 'meera1234',
        is_active: true,
        letter_status: null,
      }])
      .mockResolvedValue([])
    adminService.deleteUser.mockResolvedValue(undefined)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('confirms and deletes only the selected account', async () => {
    render(<ManageFriends />)

    fireEvent.click(await screen.findByRole('button', { name: /delete account/i }))

    await waitFor(() => expect(adminService.deleteUser).toHaveBeenCalledWith('friend-1'))
    expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining('Meera (@meera1234)'))
    expect(await screen.findByText(/account and associated content were deleted/i)).toBeTruthy()
  })
})
