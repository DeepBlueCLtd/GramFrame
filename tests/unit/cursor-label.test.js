import { describe, it, expect } from 'vitest'
import {
  CURSOR_LABEL_FONT_SIZE,
  cursorLabelPlacement,
  formatCursorFrequency
} from '../../src/rendering/cursorLabel.js'
import { labelPlateRect } from '../../src/utils/labelPlate.js'

/**
 * @fileoverview Unit coverage for the frequency label that follows the pointer.
 *
 * What it says (one decimal place, " Hz") and where it goes (upper-right of the
 * pointer, flipping away from the right and top edges, never leaving the gram)
 * are pure. The wiring to the pointer is covered in tests/cursor-label.spec.js.
 */

const AREA = { left: 54, top: 10, width: 800, height: 400 }
const TEXT_WIDTH = 60

/**
 * The plate a placement would draw.
 * @param {{x: number, y: number, textAnchor: string}} placement - Placement
 * @returns {{x: number, y: number, width: number, height: number}} Plate rect
 */
function plateFor(placement) {
  return labelPlateRect({ ...placement, width: TEXT_WIDTH, fontSize: CURSOR_LABEL_FONT_SIZE })
}

/**
 * Assert a plate lies wholly inside the area.
 * @param {{x: number, y: number, width: number, height: number}} plate - Plate rect
 */
function expectInsideArea(plate) {
  expect(plate.x).toBeGreaterThanOrEqual(AREA.left)
  expect(plate.y).toBeGreaterThanOrEqual(AREA.top)
  expect(plate.x + plate.width).toBeLessThanOrEqual(AREA.left + AREA.width)
  expect(plate.y + plate.height).toBeLessThanOrEqual(AREA.top + AREA.height)
}

describe('formatCursorFrequency', () => {
  it('gives one decimal place and the unit', () => {
    expect(formatCursorFrequency(123.456)).toBe('123.5 Hz')
    expect(formatCursorFrequency(50)).toBe('50.0 Hz')
    expect(formatCursorFrequency(0)).toBe('0.0 Hz')
  })
})

describe('cursorLabelPlacement', () => {
  it('sits up and to the right of the pointer, clear of it', () => {
    const pointer = { x: 300, y: 200 }
    const placement = cursorLabelPlacement(pointer, AREA, TEXT_WIDTH)
    const plate = plateFor(placement)

    expect(placement.textAnchor).toBe('start')
    expect(plate.x).toBeGreaterThan(pointer.x)
    expect(plate.y + plate.height).toBeLessThan(pointer.y)
    expectInsideArea(plate)
  })

  it('flips to the left of the pointer near the right edge', () => {
    const pointer = { x: AREA.left + AREA.width - 20, y: 200 }
    const placement = cursorLabelPlacement(pointer, AREA, TEXT_WIDTH)
    const plate = plateFor(placement)

    expect(placement.textAnchor).toBe('end')
    expect(plate.x + plate.width).toBeLessThan(pointer.x)
    expectInsideArea(plate)
  })

  it('drops below the pointer near the top edge', () => {
    const pointer = { x: 300, y: AREA.top + 5 }
    const plate = plateFor(cursorLabelPlacement(pointer, AREA, TEXT_WIDTH))

    expect(plate.y).toBeGreaterThan(pointer.y)
    expectInsideArea(plate)
  })

  it('stays inside the gram in the top-right corner', () => {
    const pointer = { x: AREA.left + AREA.width - 1, y: AREA.top + 1 }
    expectInsideArea(plateFor(cursorLabelPlacement(pointer, AREA, TEXT_WIDTH)))
  })

  it('stays inside the gram at the bottom-left corner', () => {
    const pointer = { x: AREA.left + 1, y: AREA.top + AREA.height - 1 }
    expectInsideArea(plateFor(cursorLabelPlacement(pointer, AREA, TEXT_WIDTH)))
  })

  it('pins to the edges of an area too small for either side', () => {
    const narrow = { left: 0, top: 0, width: 90, height: 30 }
    const placement = cursorLabelPlacement({ x: 45, y: 15 }, narrow, TEXT_WIDTH)
    const plate = plateFor(placement)

    expect(plate.x).toBeGreaterThanOrEqual(narrow.left)
    expect(plate.y).toBeGreaterThanOrEqual(narrow.top)
  })
})
