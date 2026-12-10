import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../../test-helpers/render-route'

const VIEW_PATH = '/recipes/desserts/cookies/chocolate-chip-cookies/view'

describe('Exporting a recipe', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('downloads the recipe as a Markdown file named after the recipe', async () => {
    const user = userEvent.setup()
    const files: { name: string; blob: Blob }[] = []
    const blobs = new Map<string, Blob>()

    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      const url = `blob:test-${blobs.size}`
      blobs.set(url, blob as Blob)
      return url
    })
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      files.push({ name: this.download, blob: blobs.get(this.href) as Blob })
    })

    await renderRoute(VIEW_PATH)

    await user.click(await screen.findByRole('button', { name: 'Export' }))
    await user.click(screen.getByRole('menuitem', { name: 'Download Markdown (.md)' }))

    await waitFor(() => expect(files).toHaveLength(1))
    expect(files[0].name).toBe('chocolate-chip-cookies.md')

    const markdown = await files[0].blob.text()
    expect(markdown).toContain('# Chocolate Chip Cookies')
    expect(markdown).toContain('- **Category:** Desserts / Cookies')
    expect(markdown).toContain('- **Dietary preferences:** Vegan')
    expect(markdown).toContain('## Ingredients\n\nFlour\nSugar\nChocolate chips')
    expect(markdown).toContain('## Directions\n\nMix and bake')
  })

  it('opens the print dialog so the recipe can be printed or saved as a PDF', async () => {
    const user = userEvent.setup()
    // The test DOM has no window.print, so stub it for this test
    const print = vi.fn()
    vi.stubGlobal('print', print)

    await renderRoute(VIEW_PATH)

    await user.click(await screen.findByRole('button', { name: 'Export' }))
    await user.click(screen.getByRole('menuitem', { name: 'Print / Save as PDF' }))

    expect(print).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })
})
