import { expect, test } from '@playwright/test'

test('browses from the home page to a recipe', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible()
  await page.getByRole('link', { name: /Desserts/ }).click()

  await expect(page.getByRole('heading', { name: 'Desserts' })).toBeVisible()
  await page.getByRole('link', { name: /Cookies/ }).click()

  await expect(page.getByRole('heading', { name: 'Cookies' })).toBeVisible()
  await page.getByRole('link', { name: 'Chocolate Chip Cookies' }).click()

  await expect(page.getByRole('heading', { name: 'Chocolate Chip Cookies' })).toBeVisible()
  await expect(page.getByText('Mix and bake')).toBeVisible()
})

test('searches recipes by title', async ({ page }) => {
  await page.goto('/recipes/list?s=chip')

  await expect(page.getByRole('link', { name: 'Chocolate Chip Cookies' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sugar Cookies' })).toHaveCount(0)
})
