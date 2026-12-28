import { expect, test } from '@playwright/test'
import { signIn } from './helpers'

const EDIT_PATH = '/recipes/desserts/cookies/chocolate-chip-cookies/edit'

test('header buttons show a ring when focused from the keyboard', async ({ page }) => {
  await page.goto('/')

  const search = page.getByRole('button', { name: 'Search' })
  await expect(search).toBeVisible()
  // The ring is the only box shadow 3px wide with no offset or blur
  await expect(search).not.toHaveCSS('box-shadow', /0px 0px 0px 3px/)

  await page.getByRole('link', { name: 'Log in' }).focus()
  await page.keyboard.press('Tab')

  await expect(search).toBeFocused()
  await expect(search).toHaveCSS('box-shadow', /0px 0px 0px 3px/)
})

test('the browser back button asks before losing changes', async ({ page }) => {
  await signIn(page)
  await page.goto(EDIT_PATH.replace('/edit', '/view'))
  await page.getByRole('link', { name: 'Edit' }).click()
  await page.getByLabel('Title').fill('Better Cookies')

  await page.goBack()
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  await expect(page.getByLabel('Title')).toHaveValue('Better Cookies')

  await page.getByRole('button', { name: 'Save recipe' }).click()
  await expect(page).toHaveURL(/\/view/)
  await expect(page.getByRole('heading', { name: 'Better Cookies' })).toBeVisible()
})

test('moving a recipe to another category needs a subcategory choice', async ({ page }) => {
  await signIn(page)
  await page.goto(EDIT_PATH)
  await page.getByLabel('Category', { exact: true }).selectOption('2')

  await expect(page.getByLabel('Subcategory')).toHaveValue('')
  await page.getByRole('button', { name: 'Save recipe' }).click()
  await expect(page).toHaveURL(/\/edit/)
})

test('the signed-in header fits on one line', async ({ page }) => {
  await signIn(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')

  const first = await page.getByRole('link', { name: 'Add recipe' }).boundingBox()
  const last = await page.getByRole('link', { name: 'Log out' }).boundingBox()

  const siteName = await page.getByRole('link', { name: 'Lemfamy Recipes' }).boundingBox()

  expect(first?.y).toBe(last?.y)
  // Two lines of text would be 40px tall
  expect(siteName?.height).toBeLessThan(30)
  expect(first?.width).toBeGreaterThanOrEqual(44)
  expect(last!.x + last!.width).toBeLessThanOrEqual(360)
})

test('searching again from the results page keeps focus in the search box', async ({ page }) => {
  await page.goto('/recipes/list?s=chip')

  const input = page.getByRole('searchbox')
  await input.fill('spaghetti')
  await input.press('Enter')
  await expect(page.getByRole('link', { name: 'Spaghetti' })).toBeVisible()
  await expect(input).toBeFocused()

  await page.goBack()
  await expect(input).toHaveValue('chip')
})
