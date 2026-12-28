import { expect, test } from '@playwright/test'
import { signIn } from './helpers'

test('adds a recipe and opens it', async ({ page }) => {
  await signIn(page)
  await page.goto('/recipes/add')

  await expect(page.getByRole('heading', { name: 'Add recipe' })).toBeVisible()
  await page.getByLabel('Title').fill('Lemon Bars')
  await page.getByLabel('Category', { exact: true }).selectOption('1')
  await page.getByLabel('Subcategory').selectOption('10')
  await page.getByLabel('Ingredients').fill('Lemons\nSugar')
  await page.getByLabel('Directions').fill('Bake until set')
  await page.getByRole('button', { name: 'Add recipe' }).click()

  await expect(page).toHaveURL(/\/recipes\/desserts\/cookies\/lemon-bars\/view/)
  await expect(page.getByRole('heading', { name: 'Lemon Bars' })).toBeVisible()
})
