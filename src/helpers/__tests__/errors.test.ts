import { describe, expect, it } from 'vitest'
import { toErrorMessage, UserFacingError } from '../errors'

describe('toErrorMessage', () => {
  it('shows messages written for users', () => {
    expect(toErrorMessage(new UserFacingError('Pick a title.'), 'Fallback')).toBe('Pick a title.')
  })

  it.each(['Failed to fetch', 'Load failed', 'TypeError: Failed to fetch'])(
    'explains connection problems reported as "%s"',
    (message) => {
      expect(toErrorMessage({ message }, 'Fallback')).toMatch(/Check your connection/)
    },
  )

  it.each([new Error('duplicate key value violates constraint'), null, 'text'])(
    'hides technical details (%s)',
    (error) => {
      expect(toErrorMessage(error, 'Fallback')).toBe('Fallback')
    },
  )
})
