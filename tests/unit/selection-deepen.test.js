import { describe, it, expect } from 'vitest'
import { deepen } from '../../src/rendering/selectionHalo.js'

/**
 * @fileoverview A selected harmonic or sideband set is drawn in a deeper shade
 * of its own colour, two fifths of the way to black, rather than given a rim or
 * a pale tint (which vanished on a light grey gram). The drawing is covered in
 * tests/selection-highlight.spec.js; the colour arithmetic is here.
 */

describe('deepen', () => {
  it('moves a colour two fifths of the way to black', () => {
    expect(deepen('#ff0000')).toBe('#990000')
    expect(deepen('#ffff00')).toBe('#999900')
    expect(deepen('#ffffff')).toBe('#999999')
  })

  it('keeps the hue of a saturated palette colour', () => {
    expect(deepen('#00ff80')).toBe('#00994d')
  })

  it('accepts short hex and either case', () => {
    expect(deepen('#F00')).toBe('#990000')
  })

  it('leaves black black', () => {
    expect(deepen('#000000')).toBe('#000000')
  })

  it('declines anything that is not a hex colour', () => {
    expect(deepen('none')).toBeNull()
    expect(deepen(null)).toBeNull()
    expect(deepen('rgb(255, 0, 0)')).toBeNull()
  })
})
