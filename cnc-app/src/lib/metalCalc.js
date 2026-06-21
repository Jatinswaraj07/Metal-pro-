// ---------------------------------------------------------------------------
// Metal Weight Calculator Engine
// Densities in g/cm3. All shape formulas return volume in cm3 for given
// dimensions in mm (converted internally), then weight in kg.
// ---------------------------------------------------------------------------

export const METALS = [
  { id: "mild_steel", name: "Mild Steel", density: 7.85 },
  { id: "stainless_steel", name: "Stainless Steel (304)", density: 8.0 },
  { id: "stainless_steel_316", name: "Stainless Steel (316)", density: 8.03 },
  { id: "cast_iron", name: "Cast Iron", density: 7.2 },
  { id: "aluminium", name: "Aluminium", density: 2.7 },
  { id: "aluminium_bronze", name: "Aluminium Bronze", density: 7.7 },
  { id: "brass", name: "Brass", density: 8.44 },
  { id: "bronze", name: "Bronze", density: 8.8 },
  { id: "copper", name: "Copper", density: 8.93 },
  { id: "nickel", name: "Nickel", density: 8.9 },
  { id: "titanium", name: "Titanium", density: 4.51 },
  { id: "zinc", name: "Zinc", density: 7.14 },
  { id: "lead", name: "Lead", density: 11.34 },
  { id: "tin", name: "Tin", density: 7.28 },
  { id: "gold", name: "Gold (24k)", density: 19.32 },
  { id: "silver", name: "Silver", density: 10.49 },
  { id: "magnesium", name: "Magnesium", density: 1.74 },
  { id: "monel", name: "Monel", density: 8.8 },
  { id: "inconel", name: "Inconel", density: 8.44 },
  { id: "duplex_steel", name: "Duplex Steel", density: 7.8 },
];

// Each shape defines:
//   id, name, fields: [{key,label,unit}], volumeCm3(values, lengthMm) -> cm3
// All linear dims entered in mm; length also in mm unless noted.
export const SHAPES = [
  {
    id: "round",
    name: "Round Bar",
    fields: [{ key: "d", label: "Diameter", unit: "mm" }],
    volumeCm3: (v, L) => {
      const r = v.d / 2 / 10; // mm -> cm
      return Math.PI * r * r * (L / 10);
    },
  },
  {
    id: "round_tube",
    name: "Round Tube / Pipe",
    fields: [
      { key: "od", label: "Outer Diameter", unit: "mm" },
      { key: "id", label: "Inner Diameter", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const ro = v.od / 2 / 10;
      const ri = v.id / 2 / 10;
      return Math.PI * (ro * ro - ri * ri) * (L / 10);
    },
  },
  {
    id: "square",
    name: "Square Bar",
    fields: [{ key: "a", label: "Side", unit: "mm" }],
    volumeCm3: (v, L) => (v.a / 10) * (v.a / 10) * (L / 10),
  },
  {
    id: "square_tube",
    name: "Square Tube",
    fields: [
      { key: "a", label: "Outer Side", unit: "mm" },
      { key: "t", label: "Wall Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const outer = (v.a / 10) * (v.a / 10);
      const inner = Math.max(v.a / 10 - 2 * (v.t / 10), 0) ** 2;
      return (outer - inner) * (L / 10);
    },
  },
  {
    id: "rectangle",
    name: "Rectangle Bar / Flat",
    fields: [
      { key: "w", label: "Width", unit: "mm" },
      { key: "h", label: "Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => (v.w / 10) * (v.h / 10) * (L / 10),
  },
  {
    id: "rectangle_tube",
    name: "Rectangle Tube",
    fields: [
      { key: "w", label: "Outer Width", unit: "mm" },
      { key: "h", label: "Outer Height", unit: "mm" },
      { key: "t", label: "Wall Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const outer = (v.w / 10) * (v.h / 10);
      const inner =
        Math.max(v.w / 10 - 2 * (v.t / 10), 0) *
        Math.max(v.h / 10 - 2 * (v.t / 10), 0);
      return (outer - inner) * (L / 10);
    },
  },
  {
    id: "sheet",
    name: "Sheet / Plate",
    fields: [
      { key: "w", label: "Width", unit: "mm" },
      { key: "l2", label: "Length", unit: "mm" },
      { key: "t", label: "Thickness", unit: "mm" },
    ],
    volumeCm3: (v) => (v.w / 10) * (v.l2 / 10) * (v.t / 10),
    noLengthField: true,
  },
  {
    id: "hexagon",
    name: "Hexagon Bar",
    fields: [{ key: "a", label: "Across Flats (A/F)", unit: "mm" }],
    volumeCm3: (v, L) => {
      const s = v.a / Math.sqrt(3) / 10; // side length from across-flats
      const area = (3 * Math.sqrt(3) / 2) * s * s;
      return area * (L / 10);
    },
  },
  {
    id: "octagon",
    name: "Octagon Bar",
    fields: [{ key: "a", label: "Across Flats (A/F)", unit: "mm" }],
    volumeCm3: (v, L) => {
      const af = v.a / 10;
      const area = 2 * (Math.sqrt(2) - 1) * af * af;
      return area * (L / 10);
    },
  },
  {
    id: "i_beam",
    name: "I-Beam",
    fields: [
      { key: "h", label: "Height", unit: "mm" },
      { key: "w", label: "Flange Width", unit: "mm" },
      { key: "tw", label: "Web Thickness", unit: "mm" },
      { key: "tf", label: "Flange Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const h = v.h / 10, w = v.w / 10, tw = v.tw / 10, tf = v.tf / 10;
      const area = 2 * w * tf + (h - 2 * tf) * tw;
      return area * (L / 10);
    },
  },
  {
    id: "h_beam",
    name: "H-Beam (Wide Flange)",
    fields: [
      { key: "h", label: "Height", unit: "mm" },
      { key: "w", label: "Flange Width", unit: "mm" },
      { key: "tw", label: "Web Thickness", unit: "mm" },
      { key: "tf", label: "Flange Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const h = v.h / 10, w = v.w / 10, tw = v.tw / 10, tf = v.tf / 10;
      const area = 2 * w * tf + (h - 2 * tf) * tw;
      return area * (L / 10);
    },
  },
  {
    id: "channel",
    name: "Channel (C-Section)",
    fields: [
      { key: "h", label: "Height", unit: "mm" },
      { key: "w", label: "Flange Width", unit: "mm" },
      { key: "tw", label: "Web Thickness", unit: "mm" },
      { key: "tf", label: "Flange Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const h = v.h / 10, w = v.w / 10, tw = v.tw / 10, tf = v.tf / 10;
      const area = 2 * w * tf + (h - 2 * tf) * tw;
      return area * (L / 10);
    },
  },
  {
    id: "angle",
    name: "Angle (L-Section)",
    fields: [
      { key: "a", label: "Side A", unit: "mm" },
      { key: "b", label: "Side B", unit: "mm" },
      { key: "t", label: "Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const a = v.a / 10, b = v.b / 10, t = v.t / 10;
      const area = a * t + (b - t) * t;
      return area * (L / 10);
    },
  },
  {
    id: "t_section",
    name: "T-Section",
    fields: [
      { key: "h", label: "Height", unit: "mm" },
      { key: "w", label: "Flange Width", unit: "mm" },
      { key: "tw", label: "Web Thickness", unit: "mm" },
      { key: "tf", label: "Flange Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => {
      const h = v.h / 10, w = v.w / 10, tw = v.tw / 10, tf = v.tf / 10;
      const area = w * tf + (h - tf) * tw;
      return area * (L / 10);
    },
  },
  {
    id: "flat_bar",
    name: "Flat Bar",
    fields: [
      { key: "w", label: "Width", unit: "mm" },
      { key: "t", label: "Thickness", unit: "mm" },
    ],
    volumeCm3: (v, L) => (v.w / 10) * (v.t / 10) * (L / 10),
  },
  {
    id: "wire",
    name: "Wire",
    fields: [{ key: "d", label: "Diameter", unit: "mm" }],
    volumeCm3: (v, L) => {
      const r = v.d / 2 / 10;
      return Math.PI * r * r * (L / 10);
    },
  },
];

export function getShape(id) {
  return SHAPES.find((s) => s.id === id);
}
export function getMetal(id) {
  return METALS.find((m) => m.id === id);
}

/**
 * Compute weight (kg) from dimensions, or reverse-compute length (mm)
 * from a target weight (kg).
 */
export function calcWeight({ shapeId, metalId, values, lengthMm, quantity = 1 }) {
  const shape = getShape(shapeId);
  const metal = getMetal(metalId);
  if (!shape || !metal) return null;
  const volumeCm3 = shape.volumeCm3(values, lengthMm || 0);
  const weightKgEach = (volumeCm3 * metal.density) / 1000;
  const qty = Number(quantity) || 1;
  return {
    volumeCm3,
    weightKgEach,
    weightKgTotal: weightKgEach * qty,
    quantity: qty,
  };
}

export function calcLengthFromWeight({ shapeId, metalId, values, targetWeightKg }) {
  const shape = getShape(shapeId);
  const metal = getMetal(metalId);
  if (!shape || !metal) return null;
  // volume needed (cm3) = weight(kg)*1000 / density
  const neededVolumeCm3 = (targetWeightKg * 1000) / metal.density;
  // volumeCm3 = areaCm2 * lengthCm => find areaCm2 by calling volumeCm3 with L=10mm (1cm)
  const areaCm2 = shape.volumeCm3(values, 10) / 1; // L=10mm => 1cm length
  if (areaCm2 <= 0) return null;
  const lengthCm = neededVolumeCm3 / areaCm2;
  return { lengthMm: lengthCm * 10 };
}
