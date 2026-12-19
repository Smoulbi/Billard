// Common dimensions for the solver, the basket and the rendered table.
export const GRAVITY=9.81;
export const LENGTH = 1.27;
export const FOOT_SPOT_X = LENGTH / 2;
export const WIDTH = 0.635;
export const RADIUS = 0.028575;
// Jaw-to-jaw openings near the wide end of WPA tournament dimensions.
export const CORNER_CUT = 0.1174 / Math.SQRT2;
export const SIDE_CUT = 0.130 / 2;
export const NOSE_HEIGHT = 2 * RADIUS * 0.635; // WPA: 63.5% of ball diameter
// Height of the cap above the cloth. Shared by the rendered rail and jump clearance.
export const RAIL_TOP = 0.045;
export const CORNER_POCKET_SHELF = 0.035; // 35 mm, within WPA 25.4–57.15 mm
export const SIDE_POCKET_SHELF = 0.006; // 6 mm, within WPA 0–9.525 mm

const POCKETS = [];
for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  POCKETS.push({x: sx * LENGTH, z: sz * WIDTH, sx, sz,
    radius: CORNER_CUT, kind: 'corner', shelf: CORNER_POCKET_SHELF});
}
for (const sz of [-1, 1]) {
  POCKETS.push({x: 0, z: sz * WIDTH, sz,
    radius: SIDE_CUT + 0.005, kind: 'side', shelf: SIDE_POCKET_SHELF});
}

export function getPockets() {
  return POCKETS;
}
