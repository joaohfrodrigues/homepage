/**
 * Web Mercator for the map on the study wall. Map coordinates are normalised:
 * x runs 0..1 from 180°W to 180°E, y runs 0..1 from ~85°N to ~85°S. A view is a
 * window into that square, rasterized by world-map.ts.
 */

export interface MapView {
  x: number
  y: number
  w: number
  h: number
}

export function mercX(lon: number): number {
  return (lon + 180) / 360
}

export function mercY(lat: number): number {
  const clamped = Math.max(-85, Math.min(85, lat))
  const rad = (clamped * Math.PI) / 180
  return 0.5 - Math.log(Math.tan(Math.PI / 4 + rad / 2)) / (2 * Math.PI)
}

/** Western Europe, from the Azores to the Adriatic, grown to `aspect` (width / height) around its centre. */
export function europeView(aspect: number): MapView {
  const west = mercX(-30)
  const east = mercX(22)
  const north = mercY(56)
  const south = mercY(35)
  const w = Math.max(east - west, (south - north) * aspect)
  const h = w / aspect
  return { x: (west + east - w) / 2, y: (north + south - h) / 2, w, h }
}
