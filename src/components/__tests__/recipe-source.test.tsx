import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RecipeSource } from '../recipe-source'

describe('RecipeSource', () => {
  it('links to a web address', () => {
    render(<RecipeSource source="https://example.com/cookies" />)

    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.com/cookies')
  })

  it.each(['Mom', 'javascript:alert(1)', 'https://'])('shows %s as plain text', (source) => {
    render(<RecipeSource source={source} />)

    expect(screen.getByText(source)).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('says when there is no source', () => {
    render(<RecipeSource source={null} />)

    expect(screen.getByText('No source')).toBeInTheDocument()
  })
})
