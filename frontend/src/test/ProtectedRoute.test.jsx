import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../services/authService.js', () => ({
  default: { me: vi.fn(), login: vi.fn(), logout: vi.fn() },
}))

import authService from '../services/authService.js'
import ProtectedRoute from '../components/ProtectedRoute.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'

function tree() {
  return (
    <AuthProvider>
      <MemoryRouter initialEntries={['/dashboard/letter']}>
        <Routes>
          <Route path="/" element={<p>landing</p>} />
          <Route path="/login" element={<p>login page</p>} />
          <Route path="/change-password" element={<p>change password page</p>} />
          <Route path="/admin/dashboard" element={<p>admin home</p>} />
          <Route element={<ProtectedRoute role="recipient" />}>
            <Route path="/dashboard/letter" element={<p>recipient secret</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )
}

beforeEach(() => {
  authService.me.mockReset()
})

describe('ProtectedRoute', () => {
  it('shows the loading state until the session is known', () => {
    authService.me.mockReturnValue(new Promise(() => {}))
    render(tree())
    expect(screen.getByText(/unlocking your scrapbook/i)).toBeTruthy()
  })

  it('sends anonymous visitors to the login page', async () => {
    authService.me.mockRejectedValue(new Error('401'))
    render(tree())
    await waitFor(() => expect(screen.getByText('login page')).toBeTruthy())
    expect(screen.queryByText('recipient secret')).toBeNull()
  })

  it('admits a recipient with the matching role', async () => {
    authService.me.mockResolvedValue({
      user_id: 'u1',
      display_name: 'Meera',
      role: 'recipient',
      must_change_password: false,
    })
    render(tree())
    await waitFor(() => expect(screen.getByText('recipient secret')).toBeTruthy())
  })

  it('forces a must-change-password recipient to the password screen', async () => {
    authService.me.mockResolvedValue({
      user_id: 'u1',
      display_name: 'Meera',
      role: 'recipient',
      must_change_password: true,
    })
    render(tree())
    await waitFor(() => expect(screen.getByText('change password page')).toBeTruthy())
    expect(screen.queryByText('recipient secret')).toBeNull()
  })

  it('redirects an admin who tries to open a recipient route', async () => {
    authService.me.mockResolvedValue({
      user_id: 'a1',
      display_name: 'Saniya',
      role: 'admin',
      must_change_password: false,
    })
    render(tree())
    await waitFor(() => expect(screen.getByText('admin home')).toBeTruthy())
    expect(screen.queryByText('recipient secret')).toBeNull()
  })
})
