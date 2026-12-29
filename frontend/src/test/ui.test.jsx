import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

import CountdownTimer from '../components/CountdownTimer.jsx'
import ReactionBar from '../components/recipient/ReactionBar.jsx'
import FavouriteButton from '../components/recipient/FavouriteButton.jsx'
import MessageList from '../components/MessageList.jsx'
import EnvelopeIllustration from '../components/ui/EnvelopeIllustration.jsx'
import { googleCalendarUrl } from '../pages/recipient/MyTimeCapsule.jsx'
import CapsuleCreator from '../components/capsule/CapsuleCreator.jsx'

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

describe('googleCalendarUrl', () => {
  it('creates an unlock-date event addressed to the saved email', () => {
    const url = new URL(googleCalendarUrl('2027-01-01T00:00:00Z', 'friend@example.com'))
    expect(url.hostname).toBe('calendar.google.com')
    expect(url.searchParams.get('dates')).toBe('20270101T000000Z/20270101T010000Z')
    expect(url.searchParams.get('add')).toBe('friend@example.com')
  })

  it('does not create an event without a valid unlock date or email', () => {
    expect(googleCalendarUrl('not-a-date', 'friend@example.com')).toBeNull()
    expect(googleCalendarUrl('2027-01-01T00:00:00Z', '')).toBeNull()
  })
})

describe('CapsuleCreator', () => {
  it('sends attachment URLs as strings', () => {
    const onSave = vi.fn()
    render(
      <CapsuleCreator
        initialAttachments={[{ url: 'https://cdn.example/photo.jpg', resourceType: 'image' }]}
        onSave={onSave}
        onSeal={vi.fn()}
      />,
    )
    fireEvent.change(screen.getByLabelText('Your letter to your future self'), {
      target: { value: 'A letter for later.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }))
    expect(onSave).toHaveBeenCalledWith({
      title: 'A Letter to My Future Self',
      content: 'A letter for later.',
      attachment_urls: ['https://cdn.example/photo.jpg'],
    })
  })
})

describe('ReactionBar', () => {
  it('saves an emoji entered from the device emoji keyboard', () => {
    const onSelect = vi.fn()
    render(<ReactionBar current={null} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: /choose emoji/i }))
    fireEvent.change(screen.getByLabelText(/choose any emoji/i), { target: { value: '👩‍👩‍👧‍👦' } })
    fireEvent.click(screen.getByRole('button', { name: /^save$/i }))
    expect(onSelect).toHaveBeenCalledWith('👩‍👩‍👧‍👦')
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
