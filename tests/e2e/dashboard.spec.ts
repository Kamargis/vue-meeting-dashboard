/**
 * E2E tests for Meeting Dashboard
 *
 * REACT COMPARISON:
 * - Playwright ≈ same in React (framework-agnostic)
 * - page.goto() ≈ identical API
 * - Selectors work the same way
 *
 * KEY DIFFERENCES:
 * - Testing compiled Vue components (no JSX)
 * - Vuetify classes/components in DOM
 * - Vue's template directives render to standard HTML
 */

import { test, expect } from '@playwright/test'

test.describe('Meeting Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should load the dashboard', async ({ page }) => {
    // Check page title
    await expect(page.locator('h1')).toContainText('Meeting Dashboard')

    // Check stats cards are visible
    await expect(page.locator('text=Total Meetings')).toBeVisible()
    await expect(page.locator('text=Upcoming')).toBeVisible()
    await expect(page.locator('text=Live')).toBeVisible()
    await expect(page.locator('text=Historical')).toBeVisible()
  })

  test('should display meetings in table', async ({ page }) => {
    // Wait for data to load (async state)
    await page.waitForSelector('text=Meetings', { timeout: 10000 })

    // Check table is visible
    const table = page.locator('.v-data-table')
    await expect(table).toBeVisible()

    // Check at least one meeting is displayed
    const rows = table.locator('tbody tr')
    const rowCount = await rows.count()
    expect(rowCount).toBeGreaterThan(0)
  })

  test('should filter meetings by search', async ({ page }) => {
    // Wait for table to load
    await page.waitForSelector('.v-data-table', { timeout: 10000 })

    // Get initial count
    const table = page.locator('.v-data-table tbody')
    const initialRows = await table.locator('tr').count()

    // Type in search box
    const searchInput = page.locator('input[placeholder*="Search"]')
    await searchInput.fill('Climate')

    // Wait for filtered results
    await page.waitForTimeout(500)

    // Check filtered count is less
    const filteredRows = await table.locator('tr').count()
    expect(filteredRows).toBeLessThan(initialRows)
    expect(filteredRows).toBeGreaterThan(0)

    // Check results contain search term
    const firstRow = table.locator('tr').first()
    const rowText = await firstRow.textContent()
    expect(rowText?.toLowerCase()).toContain('climate')
  })

  test('should open meeting detail modal on row click', async ({ page }) => {
    // Wait for table to load
    await page.waitForSelector('.v-data-table', { timeout: 10000 })

    // Click first row
    const firstRow = page.locator('.v-data-table tbody tr').first()
    await firstRow.click()

    // Check modal is visible
    const modal = page.locator('.v-dialog')
    await expect(modal).toBeVisible()

    // Check modal has content
    await expect(modal.locator('text=Description')).toBeVisible()
    await expect(modal.locator('text=Agenda Items')).toBeVisible()

    // Close modal
    const closeButton = modal.locator('button', { hasText: 'Close' })
    await closeButton.click()

    // Modal should be hidden
    await expect(modal).not.toBeVisible()
  })

  test('should display chart visualization', async ({ page }) => {
    // Wait for page to load
    await page.waitForSelector('text=Meetings Timeline', { timeout: 10000 })

    // Check chart card exists
    const chartCard = page.locator('text=Meetings Timeline').locator('..')
    await expect(chartCard).toBeVisible()

    // Check ECharts canvas is rendered
    const canvas = page.locator('canvas').first()
    await expect(canvas).toBeVisible()
  })

  test('should filter by status', async ({ page }) => {
    // Wait for filters to load
    await page.waitForSelector('text=Filter Meetings', { timeout: 10000 })

    // Click status filter dropdown
    const statusFilter = page.locator('label:has-text("Status")').locator('..')
    await statusFilter.click()

    // Select "Upcoming"
    const upcomingOption = page.locator('.v-list-item:has-text("upcoming")')
    await upcomingOption.click()

    // Close dropdown by clicking outside
    await page.locator('h1').click()

    // Wait for filter to apply
    await page.waitForTimeout(500)

    // Check results show only upcoming meetings
    const table = page.locator('.v-data-table tbody')
    const rows = table.locator('tr')
    const count = await rows.count()
    expect(count).toBeGreaterThan(0)

    // Check status chips show "upcoming"
    const statusChips = page.locator('.v-chip:has-text("upcoming")')
    const chipCount = await statusChips.count()
    expect(chipCount).toBeGreaterThan(0)
  })

  test('should reset filters', async ({ page }) => {
    // Wait for page to load
    await page.waitForSelector('.v-data-table', { timeout: 10000 })

    // Get initial count
    const table = page.locator('.v-data-table tbody')
    const initialRows = await table.locator('tr').count()

    // Apply search filter
    const searchInput = page.locator('input[placeholder*="Search"]')
    await searchInput.fill('Budget')
    await page.waitForTimeout(500)

    const filteredRows = await table.locator('tr').count()
    expect(filteredRows).toBeLessThan(initialRows)

    // Click reset button
    const resetButton = page.locator('button:has-text("Reset Filters")')
    await resetButton.click()

    // Wait for reset
    await page.waitForTimeout(500)

    // Check count is back to initial
    const resetRows = await table.locator('tr').count()
    expect(resetRows).toBe(initialRows)

    // Check search input is cleared
    const searchValue = await searchInput.inputValue()
    expect(searchValue).toBe('')
  })
})
