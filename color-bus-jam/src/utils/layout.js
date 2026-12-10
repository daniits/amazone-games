import { ACTIVE_BUS_SLOTS, BIG_BUS_CAPACITY, BUS_CAPACITY, MAX_DOCK_SIZE } from '../constants/gameConfig';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** UI scale factor: 1.0 on a 390dp-wide phone, ~1.5 on a Fire 7, ~2 on a Fire HD 10. */
export function uiScale(width, height) {
  return clamp(Math.min(width, height * 0.72) / 390, 0.82, 2.1);
}

export const GRID_FIGURE_RATIO = 0.84; // passenger figure size relative to a grid cell
export const DOCK_FIGURE_RATIO = 0.82; // passenger figure size relative to a dock slot

/**
 * Geometry of a bus with `seats` windows drawn in a w x h box (driving to the right).
 * Shared by the renderer and the flight targets. A Big Bus fits 5 smaller windows in the same box.
 */
export function busGeometry(w, h, seats = BUS_CAPACITY) {
  const wheel = Math.round(h * 0.3);
  const bodyH = h - wheel * 0.45;
  const border = Math.max(2, Math.round(h * 0.035));
  const winY = bodyH * 0.14;
  const winH = bodyH * 0.5;
  const startX = w * 0.06;
  const windowsW = w * 0.615; // the windshield always starts at the same place
  const gap = seats > BUS_CAPACITY ? w * 0.018 : w * 0.035;
  const winW = (windowsW - gap * seats) / seats;
  const windowXs = Array.from({ length: seats }, (_, i) => startX + i * (winW + gap));
  const shieldX = startX + seats * (winW + gap);
  const shieldW = w - shieldX - w * 0.035;
  const seatFig = Math.min(winW * 1.05, winH);
  const seatTop = winH - seatFig * 0.92;
  const seatCenters = windowXs.map((x) => ({ x: x + winW / 2, y: winY + seatTop + seatFig / 2 }));
  return {
    w,
    h,
    seats,
    wheel,
    wheelXs: [w * 0.13, w * 0.67],
    bodyH,
    radius: h * 0.16,
    border,
    winY,
    winH,
    winW,
    windowXs,
    shieldX,
    shieldW,
    seatFig,
    seatTop,
    seatCenters,
  };
}

/**
 * Computes every on-screen rectangle of the game screen for a play area of w x h.
 * All coordinates are relative to the centered content box (width contentW, left offsetX).
 */
export function computeGameLayout(w, h, rows, cols) {
  const contentW = Math.min(w, Math.round(h * 0.72), 860);
  const offsetX = Math.round((w - contentW) / 2);
  const s = clamp(contentW / 390, 0.82, 2.1);
  const pad = Math.round(12 * s);

  // Caps keep tablets from spending the screen on chrome instead of the parking lot.
  const headerH = Math.round(Math.min(54 * s, h * 0.075));
  const powerH = Math.round(Math.min(76 * s, h * 0.09));

  // Bus station: "next buses" preview row + two parking bays.
  const queueY = headerH;
  const queueH = Math.round(24 * s);
  let busW = Math.floor((contentW - pad * 3) / 2);
  let busH = Math.round(busW * 0.44);
  const maxBusH = Math.round(h * 0.1);
  if (busH > maxBusH) {
    busH = maxBusH;
    busW = Math.round(busH / 0.44);
  }
  const busGapX = (contentW - busW * ACTIVE_BUS_SLOTS) / (ACTIVE_BUS_SLOTS + 1);
  const busXs = Array.from({ length: ACTIVE_BUS_SLOTS }, (_, i) => Math.round(busGapX + i * (busW + busGapX)));
  // Room above the buses for roof decorations of the Shop skins (crown, ladder, ice cream...).
  const busY = queueY + queueH + Math.round(12 * s);
  const geo = busGeometry(busW, busH);
  const geoBig = busGeometry(busW, busH, BIG_BUS_CAPACITY);
  const roadY = busY + Math.round(busH * 0.25);
  const roadH = busH - Math.round(busH * 0.25) + Math.round(8 * s);
  const stationBottom = busY + busH + Math.round(10 * s);

  // Holding dock: all MAX_DOCK_SIZE slots are drawn (open ones first, then locked ones).
  const dockSize = MAX_DOCK_SIZE;
  const dockLabelH = Math.round(20 * s);
  const dockGap = Math.round(6 * s);
  const dockSlot = Math.min(
    Math.floor((contentW - pad * 2 - dockGap * (MAX_DOCK_SIZE - 1)) / MAX_DOCK_SIZE),
    Math.round(Math.min(50 * s, h * 0.06))
  );
  const dockY = stationBottom + Math.round(4 * s);
  const dockH = dockLabelH + dockSlot + Math.round(8 * s);
  const dockTotalW = dockSize * dockSlot + (dockSize - 1) * dockGap;
  const dockStartX = (contentW - dockTotalW) / 2;
  const dockXs = Array.from({ length: dockSize }, (_, i) => Math.round(dockStartX + i * (dockSlot + dockGap)));

  // Parking lot grid.
  const exitH = Math.round(18 * s);
  const gridAreaTop = dockY + dockH + exitH + Math.round(12 * s);
  const gridAreaBottom = h - powerH - Math.round(8 * s);
  const availH = Math.max(rows * 12, gridAreaBottom - gridAreaTop);
  const availW = contentW - pad * 2;
  const cell = Math.max(12, Math.floor(Math.min(availW / cols, availH / rows, 72 * s)));
  const gridW = cell * cols;
  const gridH = cell * rows;
  const gridX = Math.round((contentW - gridW) / 2);
  const gridY = Math.round(gridAreaTop + Math.max(0, availH - gridH) * 0.3);

  const powerY = h - powerH;

  return {
    w,
    h,
    contentW,
    offsetX,
    s,
    pad,
    header: { y: 0, h: headerH },
    queue: { y: queueY, h: queueH },
    bus: { w: busW, h: busH, y: busY, xs: busXs, geo, geoBig, roadY, roadH },
    dock: { y: dockY, h: dockH, labelH: dockLabelH, slot: dockSlot, gap: dockGap, xs: dockXs },
    grid: { x: gridX, y: gridY, cell, w: gridW, h: gridH, exitH },
    power: { y: powerY, h: powerH },
  };
}

export function cellCenter(L, r, c) {
  return { x: L.grid.x + c * L.grid.cell + L.grid.cell / 2, y: L.grid.y + r * L.grid.cell + L.grid.cell / 2 };
}

export function exitPoint(L, c) {
  return { x: L.grid.x + c * L.grid.cell + L.grid.cell / 2, y: L.grid.y - L.grid.exitH };
}

export function dockCenter(L, index) {
  const x = L.dock.xs[index] !== undefined ? L.dock.xs[index] : L.dock.xs[L.dock.xs.length - 1];
  return { x: x + L.dock.slot / 2, y: L.dock.y + L.dock.labelH + L.dock.slot / 2 };
}

/** Bus geometry for a bus with `capacity` seats. */
export function geoFor(L, capacity) {
  return capacity > BUS_CAPACITY ? L.bus.geoBig : L.bus.geo;
}

export function seatCenter(L, slot, seat, capacity = BUS_CAPACITY) {
  const geo = geoFor(L, capacity);
  const center = geo.seatCenters[Math.min(seat, geo.seatCenters.length - 1)];
  return { x: L.bus.xs[slot] + center.x, y: L.bus.y + center.y };
}
