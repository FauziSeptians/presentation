/**
 * KONFIGURASI SCENE DECK — sumber kebenaran tunggal untuk urutan, dwell, dan
 * math timeline. Dipakai BERSAMA oleh markup server (atribut data-dwell) dan
 * engine (perhitungan start/tin/tout), jadi jumlah scene tidak pernah di-hardcode
 * di dua tempat.
 *
 * dwell : jarak scroll (dalam satuan viewport height) selama scene diam & tampil.
 * TRANSITION : jarak scroll (vh) untuk saat scene ditukar ke scene berikutnya.
 * height track = sum(dwell) * vh + (N-1) * TRANSITION * vh + 100svh
 */

export const TRANSITION = 0.8;

export type SceneId =
  | 'hero'
  | 'about'
  | 'stack'
  | 'work'
  | 'process'
  | 'credentials'
  | 'reviews'
  | 'contact'
  | 'footer';

export type SceneConfig = {
  id: SceneId;
  /** Label di header + dot navigasi. */
  label: string;
  /** Judul untuk <section aria-labelledby> dan hash deep-link. */
  dwell: number;
};

export const SCENES: SceneConfig[] = [
  { id: 'hero', label: 'Home', dwell: 0.7 },
  { id: 'about', label: 'About Me', dwell: 1.5 },
  { id: 'stack', label: 'Stack', dwell: 1.3 },
  { id: 'work', label: 'Work', dwell: 1.5 },
  { id: 'process', label: 'Process', dwell: 1.7 },
  { id: 'credentials', label: 'Recognition', dwell: 1.3 },
  { id: 'reviews', label: 'Reviews', dwell: 1.3 },
  { id: 'contact', label: 'Contact', dwell: 0.7 },
  { id: 'footer', label: 'Connect', dwell: 0.4 },
];

export const SCENE_COUNT = SCENES.length;

/** Titik awal (vh units) tiap scene: start_i = Σ_{j<i} (dwell_j + T). */
export function sceneStarts(): number[] {
  const starts: number[] = [];
  let cursor = 0;
  for (const scene of SCENES) {
    starts.push(cursor);
    cursor += scene.dwell + TRANSITION;
  }
  return starts;
}

/** Tinggi track dalam satuan vh (belum dikalikan ukuran viewport nyata). */
export const TRACK_VH = SCENES.reduce((sum, s) => sum + s.dwell, 0) + (SCENE_COUNT - 1) * TRANSITION;

export function sceneIndexOf(id: string): number {
  return SCENES.findIndex((s) => s.id === id);
}
