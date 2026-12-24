/** What layout takes off the content's height, and the report it answers. */
export interface Room {
  readonly size: number;
  /** Set once the keyboard has stopped, and the layout for it is this one. */
  readonly rest: { readonly open: boolean } | null;
}

export const NO_ROOM: Room = { size: 0, rest: null };

export type Report = { type: 'move'; opening: boolean } | { type: 'rest'; lift: number; open: boolean };

/**
 * Opening, the content keeps its height and slides, then is laid out once in the room that's left.
 * Closing, it gets its whole height back first, so there's something to slide into view.
 */
export function roomFor(room: Room, report: Report): Room {
  if (report.type === 'rest') return { size: Math.max(0, report.lift), rest: { open: report.open } };
  return { size: report.opening ? room.size : 0, rest: null };
}
