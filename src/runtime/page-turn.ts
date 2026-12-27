// A page drawn sideways on a phone held upright (issue #355).
//
// A phone with its rotation locked never lays a page out on its side, and a
// site cannot lift the lock. So the page turns itself: a quarter turn
// clockwise, for a phone laid on its left edge. CSS does the drawing
// (shell.ts); what it does not do is turn the co-ordinates of a touch, which
// stay the glass's, so whatever reads one inside an element asks here.

let turned = false;

export function setPageTurned(on: boolean): void { turned = on; }

export function pageTurned(): boolean { return turned; }

/** Where a pointer is in an element, and the element's size, both as the page is drawn. */
export function pointWithin(
  element: Pick<Element, 'getBoundingClientRect'>, event: { clientX: number; clientY: number },
): { x: number; y: number; width: number; height: number } {
  const box = element.getBoundingClientRect();
  // Drawn a quarter turn clockwise, the page's left edge is along the top of
  // the glass and its top edge down the right.
  return turned
    ? { x: event.clientY - box.top, y: box.left + box.width - event.clientX, width: box.height, height: box.width }
    : { x: event.clientX - box.left, y: event.clientY - box.top, width: box.width, height: box.height };
}

/** The four insets of the glass, as the turned page's own edges. */
export function turnInsets(glass: { top: number; right: number; bottom: number; left: number }): typeof glass {
  return turned ? { top: glass.right, right: glass.bottom, bottom: glass.left, left: glass.top } : glass;
}
