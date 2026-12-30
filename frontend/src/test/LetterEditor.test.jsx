import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

vi.mock('quill', () => ({
  default: class MockQuill {
    constructor() {
      this.root = { innerHTML: '' }
    }
  },
}))

vi.mock('quill/dist/quill.snow.css', () => ({}))

vi.mock('../services/adminService.js', () => ({
  default: {
    listUsers: vi.fn(),
    getLetter: vi.fn(),
    createLetter: vi.fn(),
    updateLetter: vi.fn(),
    scheduleLetter: vi.fn(),
    releaseLetter: vi.fn(),
  },
}))

vi.mock('../services/uploadService.js', () => ({
  uploadImage: vi.fn(),
  uploadVideo: vi.fn(),
}))

vi.mock('../services/api.js', () => ({
  errorMessage: () => 'Could not save the letter.',
}))

import LetterEditor from '../pages/admin/LetterEditor.jsx'
import adminService from '../services/adminService.js'

describe('LetterEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    adminService.listUsers.mockResolvedValue([
      { user_id: 'friend-1', display_name: 'Meera', is_active: true },
    ])
  })

  it('creates and releases a new letter immediately', async () => {
    adminService.createLetter.mockResolvedValue({ letter_id: 'letter-1' })
    adminService.releaseLetter.mockResolvedValue({ letter_id: 'letter-1', status: 'released' })

    render(
      <MemoryRouter initialEntries={['/admin/letters/new']}>
        <Routes>
          <Route path="/admin/letters/new" element={<LetterEditor />} />
          <Route path="/admin/letters" element={<div>Letter management</div>} />
        </Routes>
      </MemoryRouter>,
    )

    await screen.findByRole('option', { name: 'Meera' })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'friend-1' } })
    fireEvent.change(screen.getByPlaceholderText('a title for their envelope'), {
      target: { value: 'A little thank you' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Send instantly' }))

    await waitFor(() => expect(adminService.createLetter).toHaveBeenCalled())
    expect(adminService.releaseLetter).toHaveBeenCalledWith('letter-1')
  })
})
