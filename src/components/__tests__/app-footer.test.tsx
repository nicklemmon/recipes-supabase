import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppFooter } from '../app-footer'

describe('AppFooter', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders a footer landmark with the app name and current year', () => {
    vi.setSystemTime(new Date('2031-03-15T12:00:00Z'))
    render(<AppFooter />)

    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent('© 2031 Lemfamy Recipes')
  })
})
