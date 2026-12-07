export type DrawerSpot = {
  id: string;
  x: number;
  y: number;
  light: { x: number; y: number; rx: number; ry: number; angle: number };
  crop: [number, number, number, number];
};

// The original product associations and hotspot coordinates are unchanged.
export const drawerSpots: DrawerSpot[] = [
  { id: "little-heart", x: 40, y: 36, light: { x: 40, y: 39, rx: 14, ry: 20, angle: 35 }, crop: [22, 22, 35, 35] },
  { id: "layer-set", x: 47, y: 51, light: { x: 45, y: 46, rx: 12, ry: 22, angle: 35 }, crop: [28, 29, 35, 35] },
  { id: "huggie-hoops", x: 62, y: 45, light: { x: 61, y: 44, rx: 9, ry: 10, angle: 30 }, crop: [51, 35, 20, 20] },
  { id: "pearl-drop", x: 77, y: 54, light: { x: 75, y: 53, rx: 7, ry: 9, angle: -30 }, crop: [67, 45, 18, 18] },
  { id: "pearl-ring", x: 62, y: 61, light: { x: 61, y: 59, rx: 8, ry: 9, angle: 0 }, crop: [53, 51, 17, 17] },
  { id: "stack-trio", x: 62, y: 75, light: { x: 61, y: 71, rx: 12, ry: 12, angle: 0 }, crop: [49, 60, 25, 25] },
];

export type Rect = { x: number; y: number; width: number; height: number };
export type PopoverPlacement = Rect & {
  side: "top" | "bottom" | "left" | "right";
  pointer: { x: number; y: number };
  leader: { x1: number; y1: number; x2: number; y2: number };
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && a.x + a.width > b.x &&
  a.y < b.y + b.height && a.y + a.height > b.y;

export function lightBounds(spot: DrawerSpot, width: number, height: number): Rect {
  const { x, y, rx, ry, angle } = spot.light;
  const radians = angle * Math.PI / 180;
  const halfWidth = Math.hypot(rx * Math.cos(radians), ry * Math.sin(radians)) * width / 100;
  const halfHeight = Math.hypot(rx * Math.sin(radians), ry * Math.cos(radians)) * height / 100;
  return { x: x * width / 100 - halfWidth, y: y * height / 100 - halfHeight, width: halfWidth * 2, height: halfHeight * 2 };
}

/** Prefer a nearby cardinal placement; return null rather than cover jewellery or a control. */
export function placeDrawerPopover(
  spot: DrawerSpot, width: number, height: number, cardWidth: number, cardHeight: number,
): PopoverPlacement | null {
  if (!width || !height || !cardHeight) return null;
  const padding = 16;
  const gap = 18;
  const zone = lightBounds(spot, width, height);
  const target = { x: spot.x * width / 100, y: spot.y * height / 100 };
  const obstacles = drawerSpots.filter(item => item.id !== spot.id).map(item => ({
    x: item.x * width / 100 - 25, y: item.y * height / 100 - 25, width: 50, height: 50,
  }));
  const candidates: Array<Rect & { side: PopoverPlacement["side"] }> = [];
  const xs = [target.x - cardWidth / 2, zone.x, zone.x + zone.width - cardWidth, padding, width - cardWidth - padding];
  const ys = [target.y - cardHeight / 2, zone.y, zone.y + zone.height - cardHeight, padding, height - cardHeight - padding];
  for (const x of xs) {
    candidates.push(
      { x: clamp(x, padding, width - cardWidth - padding), y: zone.y - gap - cardHeight, width: cardWidth, height: cardHeight, side: "top" },
      { x: clamp(x, padding, width - cardWidth - padding), y: zone.y + zone.height + gap, width: cardWidth, height: cardHeight, side: "bottom" },
    );
  }
  for (const y of ys) {
    candidates.push(
      { x: zone.x - gap - cardWidth, y: clamp(y, padding, height - cardHeight - padding), width: cardWidth, height: cardHeight, side: "left" },
      { x: zone.x + zone.width + gap, y: clamp(y, padding, height - cardHeight - padding), width: cardWidth, height: cardHeight, side: "right" },
    );
  }
  const safe = candidates.filter(card =>
    card.x >= padding && card.y >= padding &&
    card.x + card.width <= width - padding && card.y + card.height <= height - padding &&
    !overlaps(card, zone) && !obstacles.some(obstacle => overlaps(card, obstacle)),
  );
  safe.sort((a, b) => {
    const distance = (r: Rect) => Math.hypot(target.x - clamp(target.x, r.x, r.x + r.width), target.y - clamp(target.y, r.y, r.y + r.height));
    return distance(a) - distance(b);
  });
  const best = safe[0];
  if (!best) return null;
  const horizontal = best.side === "top" || best.side === "bottom";
  const anchor = {
    x: horizontal ? clamp(target.x, best.x + 20, best.x + best.width - 20) : best.side === "left" ? best.x + best.width : best.x,
    y: horizontal ? best.side === "top" ? best.y + best.height : best.y : clamp(target.y, best.y + 20, best.y + best.height - 20),
  };
  // Only draw the short portion between the illuminated jewellery and the card.
  const dx = anchor.x - target.x;
  const dy = anchor.y - target.y;
  const tx = dx > 0 ? (zone.x + zone.width - target.x) / dx : dx < 0 ? (zone.x - target.x) / dx : Infinity;
  const ty = dy > 0 ? (zone.y + zone.height - target.y) / dy : dy < 0 ? (zone.y - target.y) / dy : Infinity;
  const t = clamp(Math.min(tx, ty), 0, 1);
  return {
    ...best,
    pointer: { x: anchor.x - best.x, y: anchor.y - best.y },
    leader: { x1: target.x + dx * t, y1: target.y + dy * t, x2: anchor.x, y2: anchor.y },
  };
}
