/**
 * The frequency label that rides beside the pointer over the gram.
 *
 * A gram taller than the analyst's screen pushes the control row — and the
 * frequency readout in it — off the top of the window, so the number being
 * measured is out of sight at exactly the moment it matters. This puts that
 * number next to the pointer instead: the pointer's frequency to one decimal
 * place and suffixed "Hz", on the same white plate every other in-gram label
 * sits on (`utils/labelPlate.js`), so it reads the same over a noisy gram.
 *
 * It sits up and to the right of the pointer, clear of the hotspot and of a
 * cross cursor's arms, and flips to the left near the right edge and below
 * near the top edge, so the plate never leaves the gram. The placement is a
 * pure function, {@link cursorLabelPlacement}, so the unit lane covers it.
 *
 * The label is a reading, not a control: it takes no pointer events (a press
 * on it still lands on the gram) and is hidden from assistive technology,
 * which already hears the readout column's frequency.
 */

/// <reference path="../types.js" />

import { labelPlateExtents, measureLabelWidth, plateLabel, LABEL_PLATE_PADDING_X } from '../utils/labelPlate.js'
import { getImageBounds, getRenderDimensions } from '../utils/coordinates.js'

/** SVG namespace for element creation */
const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Class on the group holding the label.
 * @type {string}
 */
const CURSOR_LABEL_CLASS = 'gram-frame-cursor-label'

/**
 * Font size of the label, in px — the size of a marker label, which it sits
 * among.
 * @type {number}
 */
export const CURSOR_LABEL_FONT_SIZE = 12

/**
 * Gap (px) between the pointer's hotspot and the nearest edge of the plate,
 * on each axis — enough to keep the plate out from under the arrow cursor.
 * @type {number}
 */
const POINTER_GAP = 12

/**
 * The label per component SVG. Held here rather than on `instance.ui`, which
 * is the component's stated DOM surface: this is drawing state.
 * @type {WeakMap<SVGSVGElement, SVGGElement>}
 */
const labels = new WeakMap()

/**
 * The text of the label for a frequency: one decimal place, then " Hz".
 * @param {number} freq - Frequency in Hz
 * @returns {string} The label text, e.g. "123.4 Hz"
 */
export function formatCursorFrequency(freq) {
  return `${freq.toFixed(1)} Hz`
}

/**
 * Where to draw the label for a pointer, kept wholly inside the axes area.
 *
 * Upper-right of the pointer by default; left of it when the plate would cross
 * the right edge, below it when the plate would cross the top. If the area is
 * too small for either side, the plate is clamped against the edge instead.
 *
 * @param {{x: number, y: number}} pointer - Pointer position, SVG units
 * @param {{left: number, top: number, width: number, height: number}} area - Axes area, SVG units
 * @param {number} textWidth - Width of the label text, px
 * @param {number} [fontSize] - Font size, px
 * @returns {{x: number, y: number, textAnchor: 'start'|'end'}} Text anchor point and alignment
 */
export function cursorLabelPlacement(pointer, area, textWidth, fontSize = CURSOR_LABEL_FONT_SIZE) {
  const { above, below } = labelPlateExtents(fontSize)
  const plateWidth = textWidth + LABEL_PLATE_PADDING_X * 2
  const right = area.left + area.width
  const bottom = area.top + area.height

  // Horizontal: text starts after the gap, or ends before it when that runs
  // off the right edge. `start` and `end` put the plate's near edge the
  // padding beyond the anchor, so the anchor sits gap + padding from the pointer.
  let textAnchor = /** @type {'start'|'end'} */ ('start')
  let x = pointer.x + POINTER_GAP + LABEL_PLATE_PADDING_X
  if (x - LABEL_PLATE_PADDING_X + plateWidth > right) {
    textAnchor = 'end'
    x = pointer.x - POINTER_GAP - LABEL_PLATE_PADDING_X
    // Still off the left edge: pin the plate's left edge to the area.
    if (x + LABEL_PLATE_PADDING_X - plateWidth < area.left) {
      textAnchor = 'start'
      x = area.left + LABEL_PLATE_PADDING_X
    }
  }

  // Vertical: plate bottom the gap above the pointer, or plate top the gap
  // below it when that runs off the top edge.
  let y = pointer.y - POINTER_GAP - below
  if (y - above < area.top) {
    y = pointer.y + POINTER_GAP + above
    if (y + below > bottom) {
      y = Math.max(area.top + above, bottom - below)
    }
  }

  return { x, y, textAnchor }
}

/**
 * The axes area, in SVG units: where the gram is drawn. The image element
 * itself may be larger when zoomed, but is clipped to this.
 * @param {import("../utils/coordinates.js").Viewport} viewport - Current viewport
 * @returns {{left: number, top: number, width: number, height: number}} Axes area
 */
function axesArea(viewport) {
  const { left, top } = getImageBounds(viewport)
  const { renderWidth, renderHeight } = getRenderDimensions(viewport)
  return { left, top, width: renderWidth, height: renderHeight }
}

/**
 * Show the label beside the pointer with the frequency under it, or move and
 * re-word the one already showing.
 * @param {SVGSVGElement} svg - The component's SVG
 * @param {import("../utils/coordinates.js").Viewport} viewport - Current viewport, for the axes area
 * @param {{svgX: number, svgY: number, freq: number}} cursor - Pointer position and its frequency
 * @returns {void}
 */
export function showCursorLabel(svg, viewport, cursor) {

  const content = formatCursorFrequency(cursor.freq)
  const width = measureLabelWidth(content, CURSOR_LABEL_FONT_SIZE)
  const { x, y, textAnchor } = cursorLabelPlacement(
    { x: cursor.svgX, y: cursor.svgY }, axesArea(viewport), width)

  const text = document.createElementNS(SVG_NS, 'text')
  text.setAttribute('x', String(x))
  text.setAttribute('y', String(y))
  text.setAttribute('text-anchor', textAnchor)
  text.setAttribute('font-size', String(CURSOR_LABEL_FONT_SIZE))
  text.setAttribute('font-family', 'Arial, sans-serif')
  text.setAttribute('font-weight', 'bold')
  text.textContent = content

  let group = labels.get(svg)
  if (!group || group.parentNode !== svg) {
    group = /** @type {SVGGElement} */ (document.createElementNS(SVG_NS, 'g'))
    group.setAttribute('class', CURSOR_LABEL_CLASS)
    group.setAttribute('aria-hidden', 'true')
    group.setAttribute('pointer-events', 'none')
    labels.set(svg, group)
  }
  // Last child of the SVG, so it draws over the features and the axes.
  svg.appendChild(group)
  group.replaceChildren(plateLabel(text))
}

/**
 * Take the label away: the pointer has left the gram.
 * @param {SVGSVGElement} svg - The component's SVG
 * @returns {void}
 */
export function hideCursorLabel(svg) {
  const group = labels.get(svg)
  if (group) {
    group.remove()
  }
}
