// Pure geometry + spin math for the spinner wheel (kept free of React so it can be unit tested)

// Constants for wheel dimensions and colors
export const SLICE_COLORS = ['#8f2c2c', '#1f4d5c', '#855a18'];
export const WHEEL_WIDTH = 300;
export const WHEEL_HEIGHT = 300;
export const CX = WHEEL_WIDTH / 2;
export const CY = WHEEL_HEIGHT / 2;
export const BORDER_WIDTH = 1;
export const R = WHEEL_WIDTH / 2 - BORDER_WIDTH;
export const AXIS_R = Math.max(R * 0.1, 1);
export const SPIN_MS = 8000;
export const POINTER_AT = 90; // 3 oclock, measured clockwise from 12
export const EXTRA_TURNS = 8; // number of full rotations before landing

// SVG Path for a slice of the wheel
export function slicePath(startDeg: number, endDeg: number) {
  //Convert to radians and shift to 3 oclock
  const a1 = ((startDeg - 90) * Math.PI) / 180;
  const a2 = ((endDeg - 90) * Math.PI) / 180;
  const x1 = CX + R * Math.cos(a1), y1 = CY + R * Math.sin(a1);
  const x2 = CX + R * Math.cos(a2), y2 = CY + R * Math.sin(a2);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z`;
}

// Calculates the angle of each slice based on # of entries
export function sliceAngle(count: number) {
  return 360 / count;
}

// Returns a color for a slice based on its index and total number of slices
export function colorFor(i: number, n: number) {
  const c = SLICE_COLORS[i % SLICE_COLORS.length];
  // keep the last slice from matching the first
  return i === n - 1 && c === SLICE_COLORS[0] ? SLICE_COLORS[1] : c;
}

// Randomly selects a location on the wheel to land on, returns the winner at that
// location and the rotation needed to bring it under the pointer
export function computeSpin(rotation: number, entries: string[], rand: number = Math.random()) {
  const segSize = sliceAngle(entries.length);
  const pick = rand * 360;
  const idx = Math.floor(pick / segSize);
  const rotationDelta = (POINTER_AT - pick - rotation) % 360;
  return {
    winner: entries[idx],
    nextRotation: rotation + 360 * EXTRA_TURNS + rotationDelta,
  };
}
