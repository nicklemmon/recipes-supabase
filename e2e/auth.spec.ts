import { expect, test } from '@playwright/test'

test('signs in and sees the signed-in actions', async ({ page }) => {
  await page.goto('/login')

  await page.getByLabel('Email').fill('cook@example.com')
  await page.getByLabel('Password').fill('any-password')
  await page.getByRole('button', { name: 'Log in' }).click()

  await expect(page).not.toHaveURL(/\/login/)
  await expect(page.getByRole('link', { name: 'Add recipe' })).toBeVisible()
})

test('sends signed-out visitors to the log in page from a private page', async ({ page }) => {
  await page.goto('/recipes/add')

  await expect(page).toHaveURL(/\/login/)
})
