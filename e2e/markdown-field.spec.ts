import { expect, test, type Page } from '@playwright/test'
import { signIn } from './helpers'

const EDIT_URL = '/recipes/desserts/cookies/chocolate-chip-cookies/edit'

/** Saves the form and returns the recipe fields sent to the API */
async function saveRecipe(page: Page) {
  const requestPromise = page.waitForRequest(
    (request) => request.method() === 'PATCH' && request.url().includes('/rest/v1/recipes'),
  )
  await page.getByRole('button', { name: 'Save recipe' }).click()

  return (await requestPromise).postDataJSON()
}

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('saves fields that were not edited exactly as they were', async ({ page }) => {
  await page.goto(EDIT_URL)
  await expect(page.getByLabel('Ingredients')).toBeVisible()

  expect(await saveRecipe(page)).toMatchObject({
    ingredients_md: 'Flour\nSugar\nChocolate chips',
    directions_md: 'Mix and bake',
  })
})

test('asks for directions when they are empty', async ({ page }) => {
  await page.goto(EDIT_URL)
  await page.getByLabel('Directions').fill('')
  await page.getByRole('button', { name: 'Save recipe' }).click()

  await expect(page.getByText('Directions cannot be empty')).toBeVisible()
  await expect(page.getByLabel('Directions')).toBeFocused()

  await page.keyboard.type('Bake')
  await expect(page.getByText('Directions cannot be empty')).toBeHidden()
})

test('continues a list on Enter and highlights the Markdown', async ({ page }) => {
  await page.goto(EDIT_URL)
  const ingredients = page.getByLabel('Ingredients')
  await ingredients.fill('')
  await ingredients.pressSequentially('- Flour')
  await ingredients.press('Enter')
  // CodeMirror waits a frame before handling Enter on Android, so let the new line appear
  await expect(ingredients.locator('.cm-line')).toHaveCount(2)
  await ingredients.pressSequentially('**Sugar**')

  await expect(ingredients.getByText('Sugar')).toHaveCSS('font-weight', '700')
  expect(await saveRecipe(page)).toMatchObject({ ingredients_md: '- Flour\n- **Sugar**' })
})

test('moves to the next field on Tab', async ({ page }) => {
  await page.goto(EDIT_URL)
  await page.getByLabel('Ingredients').click()
  await page.keyboard.press('Tab')

  await expect(page.getByLabel('Directions')).toBeFocused()
})
