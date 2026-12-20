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

test('saves toolbar formatting as Markdown', async ({ page }) => {
  await page.goto(EDIT_URL)
  const directions = page.getByLabel('Directions')
  const toolbar = page.getByRole('toolbar', { name: 'Formatting' }).last()
  await directions.fill('')
  await toolbar.getByRole('button', { name: 'Numbered list' }).click()
  await expect(toolbar.getByRole('button', { name: 'Numbered list' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.keyboard.type('Mix')
  await page.keyboard.press('Enter')
  await toolbar.getByRole('button', { name: 'Bold' }).click()
  await page.keyboard.type('Bake')

  await expect(directions.getByRole('listitem')).toHaveText(['Mix', 'Bake'])
  expect(await saveRecipe(page)).toMatchObject({ directions_md: '1. Mix\n2. **Bake**' })
})

test('keeps line breaks when one line is edited', async ({ page }) => {
  await page.goto(EDIT_URL)
  await page.getByLabel('Ingredients').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.type(' and nuts')

  expect(await saveRecipe(page)).toMatchObject({
    ingredients_md: 'Flour  \nSugar  \nChocolate chips and nuts',
  })
})
