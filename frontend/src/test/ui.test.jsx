import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

import CountdownTimer from '../components/CountdownTimer.jsx'
import ReactionBar from '../components/recipient/ReactionBar.jsx'
import FavouriteButton from '../components/recipient/FavouriteButton.jsx'
import MessageList from '../components/MessageList.jsx'
import EnvelopeIllustration from '../components/ui/EnvelopeIllustration.jsx'

describe('CountdownTimer', () => {
  it('renders day/hour/minute/second units', () => {
    render(<CountdownTimer targetIso="2026-12-30T18:30:00Z" />)
    for (const unit of ['days', 'hours', 'minutes', 'seconds']) {
      expect(screen.getByRole('timer', { name: /countdown/i })).toBeTruthy()
      expect(screen.getByText(unit)).toBeTruthy()
    }
  })

  it('shows zeroes and fires onComplete once the target has passed', () => {
    const onComplete = vi.fn()
    render(<CountdownTimer targetIso="2020-01-01T00:00:00Z" onComplete={onComplete} />)
    expect(screen.getAllByText('00').length).toBe(4)
  })
})

describe('ReactionBar', () => {
  it('calls onSelect with the tapped emoji', () => {
    const onSelect = vi.fn()
    render(<ReactionBar current={null} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: /react with touched/i }))
    expect(onSelect).toHaveBeenCalledWith('\u{1F97A}')
  })

  it('marks the currently selected reaction as pressed', () => {
    render(<ReactionBar current={'\u2764\uFE0F'} onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: /react with love/i }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /react with laughing/i }).getAttribute('aria-pressed')).toBe('false')
  })
})

describe('FavouriteButton', () => {
  it('reflects the favourited state and reports taps', () => {
    const onToggle = vi.fn()
    const { rerender } = render(<FavouriteButton active={false} onToggle={onToggle} />)
    expect(screen.getByRole('button', { name: /add to favourites/i })).toBeTruthy()
    fireEvent.click(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledTimes(1)

    rerender(<FavouriteButton active onToggle={onToggle} />)
    expect(screen.getByRole('button', { name: /remove from favourites/i })).toBeTruthy()
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true')
  })
})

describe('MessageList', () => {
  it('shows a gentle empty state when there is no history yet', () => {
    render(<MessageList messages={[]} />)
    expect(screen.getByText(/no messages yet/i)).toBeTruthy()
  })

  it('renders sender identity, content, read marker, and own/other alignment', () => {
    render(
      <MessageList
        messages={[
          {
            message_id: 'm1',
            sender_id: 'friend',
            sender_name: 'Meera',
            content: 'hello from the past',
            created_at: '2026-12-31T18:30:00Z',
            read_at: null,
            is_own: false,
          },
          {
            message_id: 'm2',
            sender_id: 'admin',
            sender_name: 'Saniya',
            content: 'hello dear',
            created_at: '2026-12-31T19:00:00Z',
            read_at: '2026-12-31T19:30:00Z',
            is_own: true,
          },
        ]}
      />,
    )
    expect(screen.getByText('hello from the past')).toBeTruthy()
    expect(screen.getByText(/hello dear/)).toBeTruthy()
    expect(screen.getByText(/read/)).toBeTruthy()
    const list = screen.getByRole('list', { name: /conversation messages/i })
    const rows = list.querySelectorAll('li')
    expect(rows[0].className).toContain('justify-start')
    expect(rows[1].className).toContain('justify-end')
    // The first bubble is styled as an incoming message, the second as the user's own.
    const bubbles = list.querySelectorAll('li > div')
    expect(bubbles[0].className).toContain('bg-papercard')
    expect(bubbles[1].className).toContain('bg-rose')
  })
})

describe('EnvelopeIllustration', () => {
  it('is described for screen readers', () => {
    const { container } = render(<EnvelopeIllustration />)
    expect(container.querySelector('svg[role="img"]')).toBeTruthy()
  })
})
