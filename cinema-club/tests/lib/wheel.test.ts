import { describe, expect, it } from 'vitest';
import { computeSpin, colorFor, slicePath, sliceAngle, POINTER_AT } from '@/lib/wheel';

// Index of the slice sitting under the pointer after the wheel is rotated
function indexUnderPointer(rotation: number, n: number) {
  const wheelAngle = (((POINTER_AT - rotation) % 360) + 360) % 360;
  return Math.floor(wheelAngle / sliceAngle(n));
}

describe('computeSpin', () => {
  it.each([2, 3, 5, 7])('lands the winner under the pointer (%i entries)', (n) => {
    const entries = Array.from({ length: n }, (_, i) => `p${i}`);
    let rotation = 0;
    // Chain spins like the component does, so rotation keeps accumulating
    for (const rand of [0, 0.25, 0.4999, 0.5, 0.73, 0.999]) {
      const { winner, nextRotation } = computeSpin(rotation, entries, rand);
      expect(winner).toBe(entries[indexUnderPointer(nextRotation, n)]);
      rotation = nextRotation;
    }
  });
});

describe('colorFor', () => {
  it.each([2, 3, 4, 7])('never colours the last slice like the first (%i slices)', (n) => {
    expect(colorFor(n - 1, n)).not.toBe(colorFor(0, n));
  });
});

describe('slicePath', () => {
  const largeArcFlag = (path: string) => path.split(' ')[10];

  it('sets the large-arc flag only for slices over 180°', () => {
    expect(largeArcFlag(slicePath(0, 180))).toBe('0');
    expect(largeArcFlag(slicePath(0, 181))).toBe('1');
  });
});
