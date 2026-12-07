import { expect, test } from '@playwright/test'
import { signIn } from './helpers'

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

test('signs out and sees the log in link again', async ({ page }) => {
  // Known bug: after logging out, the header keeps the signed-in links until the page reloads,
  // because nothing refreshes the root route's session. Remove this line once the fix merges.
  test.fail()

  await signIn(page)
  await page.goto('/')

  await page.getByRole('link', { name: 'Log out' }).click()

  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Add recipe' })).toHaveCount(0)
})
