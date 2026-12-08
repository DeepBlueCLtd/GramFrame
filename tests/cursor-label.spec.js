import { test, expect } from './helpers/fixtures.js'

/**
 * @fileoverview E2E coverage for the frequency label that follows the pointer.
 *
 * A gram taller than the screen pushes the readout column off the top of the
 * window, so the pointer carries the frequency itself. These tests pin the
 * wiring: it appears over the gram, agrees with the readout to one decimal
 * place, follows the pointer, and goes when the pointer leaves. Placement
 * arithmetic is in tests/unit/cursor-label.test.js.
 */

const LABEL = '.gram-frame-cursor-label'

test.describe('Frequency label at the pointer', () => {
  test('shows the readout frequency to one decimal place, in Hz', async ({ gramFramePage }) => {
    await gramFramePage.waitForImageDimensions()
    await gramFramePage.moveMouse(300, 150)

    const label = gramFramePage.page.locator(`${LABEL} text`)
    await expect(label).toHaveText(/^\d+\.\d Hz$/)

    const readout = await gramFramePage.freqLED.locator('.gram-frame-led-value').textContent()
    expect(await label.textContent()).toBe(`${Number(readout).toFixed(1)} Hz`)
  })

  test('follows the pointer and changes with it', async ({ gramFramePage }) => {
    await gramFramePage.waitForImageDimensions()
    const label = gramFramePage.page.locator(`${LABEL} text`)

    await gramFramePage.moveMouse(200, 150)
    const first = await label.textContent()
    const firstX = Number(await label.getAttribute('x'))

    await gramFramePage.moveMouse(400, 150)
    await expect(label).not.toHaveText(first || '')
    expect(Number(await label.getAttribute('x'))).toBeGreaterThan(firstX)
  })

  test('is shown in every mode, without taking the pointer', async ({ gramFramePage }) => {
    await gramFramePage.waitForImageDimensions()
    for (const mode of ['Pan', 'Cross Cursor', 'Harmonics', 'Sidebands', 'Doppler']) {
      await gramFramePage.clickMode(mode)
      await gramFramePage.moveMouse(300, 150)
      await expect(gramFramePage.page.locator(LABEL)).toHaveCount(1)
    }
    await expect(gramFramePage.page.locator(LABEL)).toHaveAttribute('pointer-events', 'none')
  })

  test('goes when the pointer leaves the gram', async ({ gramFramePage }) => {
    await gramFramePage.waitForImageDimensions()
    await gramFramePage.moveMouse(300, 150)
    await expect(gramFramePage.page.locator(LABEL)).toHaveCount(1)

    // Over the axis margin: still in the SVG, but not over the gram.
    await gramFramePage.moveMouse(5, 150)
    await expect(gramFramePage.page.locator(LABEL)).toHaveCount(0)

    await gramFramePage.moveMouse(300, 150)
    await gramFramePage.page.mouse.move(0, 0)
    await expect(gramFramePage.page.locator(LABEL)).toHaveCount(0)
  })
})
