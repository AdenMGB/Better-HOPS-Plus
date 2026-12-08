import { test, expect } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

test('login page renders', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
})

test('demo login shows dashboard', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel(/hops username/i).fill('demo')
  await page.getByLabel(/^password/i).fill('demo')
  await page.getByRole('button', { name: /continue|sign/i }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 })
  await expect(page.getByText(/cover gaps/i)).toBeVisible({ timeout: 15_000 })
})