/** "2nd" becomes "2nd fl"; named areas such as "Café" stay as they are. */
export function floorLabel(floor: string): string {
  return /^\d+(st|nd|rd|th)$/i.test(floor) ? `${floor} fl` : floor;
}

/** "Gordon Library · 2nd fl" (floor omitted when empty). */
export function placeLabel(building: string, floor?: string): string {
  return [building, floor ? floorLabel(floor) : ''].filter(Boolean).join(' · ');
}
