/**
 * Impor .svg di repo ini TIDAK menghasilkan React component saat runtime:
 * Turbopack menyajikannya sebagai objek aset statis `{ src, width, height }`
 * (itulah sebabnya SkillCard memakai `Icon.src`). Tipe di svgr.d.ts tetap
 * menyatakan "React component" — ketidakcocokan itu diisolasi di satu fungsi ini
 * supaya tidak ada `any` yang tersebar di komponen.
 */
export function svgSrc(icon: unknown): string {
  const asset = icon as { src?: string } | null | undefined;
  return asset?.src ?? '';
}
