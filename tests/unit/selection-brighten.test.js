import { describe, it, expect } from 'vitest'
import { lighten } from '../../src/rendering/selectionHalo.js'

/**
 * @fileoverview A selected harmonic or sideband set is drawn in a lighter tint
 * of its own colour, half way to white, rather than given a rim. The drawing is
 * covered in tests/selection-highlight.spec.js; the colour arithmetic is here.
 */

describe('lighten', () => {
  it('moves a colour half way to white', () => {
    expect(lighten('#ff0000')).toBe('#ff8080')
    expect(lighten('#0000ff')).toBe('#8080ff')
    expect(lighten('#000000')).toBe('#808080')
  })

  it('keeps the hue of a saturated palette colour', () => {
    expect(lighten('#00ff80')).toBe('#80ffc0')
  })

  it('accepts short hex and either case', () => {
    expect(lighten('#F00')).toBe('#ff8080')
  })

  it('leaves white white', () => {
    expect(lighten('#ffffff')).toBe('#ffffff')
  })

  it('declines anything that is not a hex colour', () => {
    expect(lighten('none')).toBeNull()
    expect(lighten(null)).toBeNull()
    expect(lighten('rgb(255, 0, 0)')).toBeNull()
  })
})
