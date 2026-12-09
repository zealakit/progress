/**
 * Document-order comparator for DOM nodes using `Node.compareDocumentPosition`.
 */
export function compareDomOrder(left: Node, right: Node): number {
  if (left === right) {
    return 0;
  }
  const position = left.compareDocumentPosition(right);
  if (position & 4 /* DOCUMENT_POSITION_FOLLOWING */) {
    return -1;
  }
  if (position & 2 /* DOCUMENT_POSITION_PRECEDING */) {
    return 1;
  }
  return 0;
}
