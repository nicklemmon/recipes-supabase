import { describe, expect, it } from 'vitest'
import { canEditAsRichText } from '../rich-text'

describe('canEditAsRichText', () => {
  it.each([
    ['nothing', ''],
    ['one item per line', 'Flour\nSugar'],
    [
      'bulleted and numbered lists',
      '### Sauce\n* Tomatoes\n* Salt\n\n1. Chop\n2. Simmer\n   - Stir',
    ],
    ['a list with blank lines between items', '- Flour\n\n- Sugar'],
    ['a list that starts at 3', '3. Bake\n4. Cool'],
    ['a plain URL', 'From https://example.com/pie'],
    ['symbols that are not formatting', '1 * 2 cups, 1 < 2, 350° & rising'],
  ])('accepts %s', (_name, markdown) => {
    expect(canEditAsRichText(markdown)).toBe(true)
  })

  it.each([
    ['a table', '| Cups | Grams |\n| - | - |\n| 1 | 120 |'],
    ['an image', '![Pie](https://example.com/pie.png)'],
    ['a checklist', '- [ ] Flour\n- [x] Sugar'],
    ['HTML', '<b>Flour</b>'],
  ])('rejects %s', (_name, markdown) => {
    expect(canEditAsRichText(markdown)).toBe(false)
  })
})
