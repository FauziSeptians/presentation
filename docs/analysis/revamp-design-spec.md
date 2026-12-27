# Revamp Design Spec — "Dark Editorial Portfolio"

> **Peran:** UI/UX Engineer · **Produk:** portofolio personal Next.js (App Router) Fauzi Septians.
> **Status dokumen:** analisis & desain (TIDAK ada perubahan kode). Satu-satunya berkas yang ditulis: dokumen ini.
> **Basis bukti:** seluruh klaim kode merujuk `path:baris` di repo `presentation/`. Semua di-verifikasi ulang dengan `read_file`/`search_files` sebelum ditulis. Asumsi ditandai tegas `[ASUMSI]`.
> **Batasan peran:** dokumen ini hanya menetapkan visual, token, komponen, flow, aksesibilitas. Tidak mengubah requirement bisnis; tidak menulis logika backend.

---

## 0. Ringkasan Eksekutif

Portofolio saat ini adalah **satu halaman scroll vertikal putih/hitam** dengan aksen *aurora/rainbow* dan tipografi Poppins. Bukti:

- `src/pages/HomePage.tsx:14-59` — susunan seksi vertikal: `profile → hire → social → experience → project → skill → promotion → certification → (spacer) → blog → footer`, dalam kolom `max-w-6xl` (`HomePage.tsx:17`), `gap-36` (`HomePage.tsx:17`).
- `src/app/globals.css:19-52` — blok `@theme inline` **hanya** memetakan `--animate-rainbow`, `--color-color-1..5`, dan keyframes marquee. **Tidak ada token semantik** (`--color-bg`, `--color-surface`, `--color-text`, dst.).
- `src/app/globals.css:6-13` — variabel rainbow `--color-1..5` (oklch) ; tidak ada token warna semantik.
- `src/app/layout.tsx:9-14` — satu-satunya font: **Poppins** (weights 400/500/600/700).
- `src/components/ui/aurora-text.tsx:15` — gradient aksen **hex hardcode** `["#FF0080","#7928CA","#0070F3","#38bdf8"]`.

Revamp menggantinya dengan **deck 9 scene, dark-editorial**, memakai token yang sudah ditetapkan user (persis: `--color-bg #0B0D10`, `--color-surface #12161B`, dst.), tipografi display condensed UPPERCASE, dan **flat fallback wajib** (tanpa JS / mobile < 820px / reduced-motion).

**Prinsip progressive enhancement (kunci):** semua gaya deck hanya aktif bila JS menambahkan kelas `html.deck`. Markup server tetap **flat, urut, dan terlihat penuh** — tidak ada `opacity:0`/`visibility:hidden` yang hanya bisa dipulihkan JS.

---

## 0.1 Temuan Audit (ringkas)

| # | Severity | Temuan | Bukti (`path:baris`) |
|---|----------|--------|----------------------|
| F1 | High | Tidak ada design token semantik warna; hanya variabel rainbow. Setiap warna ditulis ad hoc. | `src/app/globals.css:6-13`, `19-52` |
| F2 | High | Rainbow/aurora hardcode di banyak berkas (scrollbar, gradient, template). Bentrok dengan aksen tunggal target. | `src/app/scrollbar.css:11-19`; `src/app/gradient.css:14`; `src/components/templates/PortofolioTemplates.tsx:12`; `ProfileTemplates.tsx:35`; `src/components/molecules/ExperienceCard.tsx:58,70,115,141` |
| F3 | High | Reveal konten bergantung JS (`initial opacity:0, y:50`) — berpotensi menyembunyikan konten di markup/jika JS mati. | `src/components/atom/AnimatedSection.tsx:24-26` |
| F4 | High | Tidak ada dukungan `prefers-reduced-motion`; ada animasi infinite (bounce, pulsing ring). | `src/components/molecules/CardHire.tsx:20-22`; `ExperienceCard.tsx:57-67` |
| F5 | High | Tipografi hanya Poppins; tidak ada font display condensed untuk heading UPPERCASE target. | `src/app/layout.tsx:9-14`; `globals.css:7,16` |
| F6 | High | `--ring` tidak didefinisikan di `@theme`, padahal dipakai untuk `focus-visible:ring-ring`. Focus ring berisiko tidak terlihat. | `src/components/ui/button.tsx:8` vs `src/app/globals.css:19-52` |
| F7 | Medium | Aksen navbar hardcode biru Tailwind, bukan token. | `src/components/atom/Navbar.tsx:67,81,84-91,118-120` |
| F8 | Medium | Skala tipografi heading ad hoc & tak konsisten antar template (`text-4xl`…`lg:text-7xl`). | `BlogTemplates.tsx:11`; `SkillTemplates.tsx:17`; `ExperienceTemplates.tsx:16`; `CertificationTemplates.tsx:11` |
| F9 | Medium | Dua pola scroll "sticky 200vh" berdampingan dengan pola satu-halaman biasa → tidak konsisten. | `SocialMediaTemplates.tsx:27,31`; `PromotionTemplates.tsx:35,38` vs `HomePage.tsx:14-59` |
| F10 | Medium | Daftar seksi navbar ≠ daftar seksi halaman (deep-link/hash) tak selaras. | `Navbar.tsx:11-18` vs `HomePage.tsx:18-56` |
| F11 | Medium | z-index ad hoc (termasuk `z-99999`). | `src/components/atom/Card.tsx:36,46`; `Navbar.tsx:58` |
| F12 | Medium | Marquee tanpa kontrol pause aksesibel & tanpa reduced-motion. | `src/components/ui/marquee.tsx:62-66` |
| F13 | Medium | `defaultTheme="dark"` + `enableSystem` + toggle tema; target dark-only. | `src/app/layout.tsx:26-31`; `Navbar.tsx:104-106,126` |
| F14 | Low | `MarqueeText` bergantung `useTheme` + text-stroke warna tema. | `src/components/atom/MarqueeText.tsx:12-14` |
| F15 | Low | Typo judul metadata "Sotware Developer". | `src/data/meta.ts:4` |
| F16 | Low | Tombol aktif pagination memakai hitam/putih, bukan token aksen. | `src/components/atom/Pagination.tsx:84-88` |
| F17 | Low | `RainbowButton` untuk "Show More" — aksen rainbow, bukan token. | `src/components/molecules/AnimatedPortofolioList.tsx:50-52` |
| F18 | Low | Status skill/experience memakai warna sebagai pembawa makna tunggal (border putih vs transparan). | `src/components/atom/SocialMedia.tsx:80-89` |

**Total temuan: 18.**

---

## 1. Design Tokens → Tailwind CSS v4 (`@theme inline`)

Tailwind v4 tidak memakai `tailwind.config.js` (terkonfirmasi: `components.json:7` `"config": ""`, `postcss.config.mjs` memakai `@tailwindcss/postcss`, `package.json` → `tailwindcss ^4`). Karena itu **satu-satunya sumber token adalah `src/app/globals.css`**.

### 1.1 Blok CSS yang harus menggantikan token lama

```css
/* src/app/globals.css — pengganti baris 6-52 */
:root {
  /* --- Color (semantik) --- */
  --color-bg:         #0B0D10;
  --color-surface:    #12161B;
  --color-surface-2:  #181D24;
  --color-border:     rgba(255, 255, 255, .09);
  --color-text:       #F4F7FA;
  --color-text-muted: #9AA7B5;

  /* --- Accent ramp --- */
  --accent-200: #BFE6FF;
  --accent-300: #9AD6FF;
  --accent-400: #6CC3FF;  /* primary */
  --accent-500: #3FAEFA;  /* hover */
  --accent-600: #1E8FE0;  /* pressed */
  --on-accent:  #06121C;
  --accent-glow: rgba(108, 195, 255, .35);

  /* --- Radius --- */
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 24px;
  --radius-pill: 999px;

  /* --- Motion --- */
  --motion-fast: 150ms;
  --motion-base: 250ms;
  --motion-slow: 500ms;
  --ease-standard: cubic-bezier(.25, .46, .45, .94); /* sudah dipakai: ExperienceCard.tsx:39 */
  --ease-out: cubic-bezier(0, 0, .2, 1);

  /* --- Z-index --- */
  --z-scene: 10;
  --z-overlay: 30;
  --z-nav: 50;
  --z-progress: 60;
  --z-dots: 40;
  --z-toast: 70;
}

@theme inline {
  /* color → utility: bg-bg / text-text / border-border / bg-accent-400 dst. */
  --color-bg: var(--color-bg);
  --color-surface: var(--color-surface);
  --color-surface-2: var(--color-surface-2);
  --color-border: var(--color-border);
  --color-text: var(--color-text);
  --color-text-muted: var(--color-text-muted);
  --color-accent-200: var(--accent-200);
  --color-accent-300: var(--accent-300);
  --color-accent-400: var(--accent-400);
  --color-accent-500: var(--accent-500);
  --color-accent-600: var(--accent-600);
  --color-on-accent: var(--on-accent);
  --color-accent-glow: var(--accent-glow);

  /* radius → rounded-sm / rounded-md / rounded-lg / rounded-pill */
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
  --radius-pill: var(--radius-pill);

  /* font → font-display / font-body */
  --font-display: var(--font-anton), 'Arial Narrow', sans-serif;
  --font-body: var(--font-inter), system-ui, sans-serif;

  /* shadow → shadow-glow */
  --shadow-glow: 0 0 40px -8px var(--accent-glow);

  /* animasi marquee dipertahankan dari blok lama */
  --animate-marquee: marquee var(--duration) linear infinite;
  --animate-marquee-vertical: marquee-vertical var(--duration) linear infinite;
  @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(calc(-100% - var(--gap))); } }
  @keyframes marquee-vertical { from { transform: translateY(0); } to { transform: translateY(calc(-100% - var(--gap))); } }
}
```

### 1.2 Tabel token → kelas Tailwind yang dihasilkan

| Kelompok | Token (wajib, persis) | Dideklarasikan di | Contoh kelas Tailwind v4 |
|---|---|---|---|
| Warna | `--color-bg #0B0D10` | `:root` → `@theme inline` | `bg-bg`, `text-bg`, `border-bg` |
| Warna | `--color-surface #12161B` | " | `bg-surface`, `rounded-lg` (kartu) |
| Warna | `--color-surface-2 #181D24` | " | `bg-surface-2` (hover/raised) |
| Warna | `--color-border rgba(255,255,255,.09)` | " | `border-border`, `divide-border` |
| Warna | `--color-text #F4F7FA` | " | `text-text` |
| Warna | `--color-text-muted #9AA7B5` | " | `text-text-muted` |
| Warna | `--color-accent-200…600` | " | `bg-accent-400`, `text-accent-400`, `border-accent-400`, `ring-accent-400`, `from-accent-400` |
| Warna | `--on-accent #06121C` | " | `text-on-accent` (teks di atas tombol aksen) |
| Warna | `--accent-glow rgba(108,195,255,.35)` | " | `shadow-glow`, `--tw-shadow-color` |
| Radius | `--radius-sm 8px / md 14px / lg 24px / pill 999px` | " | `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill` |
| Tipografi | `--font-display`, `--font-body` | `layout.tsx` (next/font) → `@theme inline` | `font-display`, `font-body` |
| Spacing | skala 4px (default Tailwind) + `--space-section` | `:root` | `p-4 p-6 py-24 gap-6 gap-12` |
| Shadow | `--shadow-glow` | " | `shadow-glow` |
| Motion | `--motion-fast/base/slow`, `--ease-standard`, `--ease-out` | " | `duration-[var(--motion-base)]`, `ease-[var(--ease-standard)]` |
| Z-index | `--z-scene/overlay/nav/progress/dots/toast` | " | `z-[var(--z-nav)]`, `z-[var(--z-progress)]` |

> Catatan penamaan: karena token user bernama `--color-text` dan `--color-border`, nama utility-nya menjadi `text-text` dan `border-border` (bukan `text-fg`/`border-subtle`). Ini diterima demi kepatuhan "token dipakai persis"; dilarang menambah alias `--color-fg`.

### 1.3 Token lama: dipertahankan vs diganti

| Token/asset lama | Bukti | Keputusan | Alasan |
|---|---|---|---|
| `--animate-marquee`, `--animate-marquee-vertical` + keyframes `marquee`/`marquee-vertical` | `globals.css:34-51` | **PERTAHANKAN** | Reusable untuk Marquee Stack; sudah token murni. |
| `@custom-variant dark (&:where([data-theme=dark]*))` | `globals.css:66` | **PERTAHANKAN** (tidak diandalkan) | Dark-only, tapi `next-themes` tetap memasang atribut; hindari refactor provider. |
| `--color-1..5` (rainbow oklch) + `--color-color-1..5` | `globals.css:6-13,19-25,54-60` | **GANTI/HAPUS** | Tidak ada konsumen sah setelah aurora dihapus → sumber "warna ad hoc". |
| `--animate-rainbow` + keyframes `rainbow` | `globals.css:20-33` | **HAPUS** | Hanya dipakai AuroraText. |
| `.gradient-animated` (`#ec4899,#7e22ce,#2563eb`) | `gradient.css:14` | **HAPUS/GANTI** dengan `linear-gradient(135deg, var(--accent-400), var(--accent-600))` | Hardcode rainbow. |
| Thumb scrollbar rainbow | `scrollbar.css:11-19` | **GANTI** `background: var(--accent-400)` | Hardcode rainbow. |
| `AuroraText` (hex default) | `aurora-text.tsx:15` | **GANTI** jadi `AccentText` ber-token atau hapus | Bertentangan dengan aksen tunggal. |
| Font Poppins | `layout.tsx:9-14`; `globals.css:7,16` | **GANTI** ke Anton (display) + Inter (body) | Target tipografi condensed UPPERCASE. |
| `.animate-slide-up`, `.animate-fade-out` | `slide.css:23-29` | **PERTAHANKAN** sebagai util flat-fallback | Berguna saat deck off. |
| `RetroGrid` | `retro-grid.tsx`; dipakai `PortofolioTemplates.tsx:15` | **HAPUS dari scene**, simpan komponen | Gaya retro tidak cocok editorial. |

**Aturan nol-hex di komponen:** setelah blok di atas, semua komponen hanya memakai kelas token. Hex hanya boleh hidup di `:root` `globals.css`.

---

## 2. Skala Tipografi

### 2.1 Pasangan font (Google Fonts via `next/font/google`)

| Peran | Font | Alasan | Variabel |
|---|---|---|---|
| Display/Heading | **Anton** | Ultra-bold condensed, impact maksimal untuk nama raksasa UPPERCASE. Single weight (400). | `--font-anton` |
| Alternatif display | *Big Shoulders Display* (variable 100–900) bila butuh kontrol berat; *Bebas Neue* bila ingin lebih tinggi-sempit. | | |
| Body/UI | **Inter** | Netral, x-height tinggi, tabular-nums untuk counter persen. | `--font-inter` |
| Alternatif body | *DM Sans* / *Manrope*. | | |

Konfigurasi (menggantikan `layout.tsx:9-14`):

```ts
const anton = Anton({ variable: '--font-anton', subsets: ['latin'], display: 'swap', weight: ['400'] });
const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' });
// <body className={classNames(anton.variable, inter.variable, 'font-body antialiased')}>
```

### 2.2 Skala (fluid `clamp` + `vw` untuk hero)

| Peran | Kelas/ukuran | Font | Weight | line-height | letter-spacing | Transform |
|---|---|---|---|---|---|---|
| Hero nama raksasa (2 baris) | `font-display text-[clamp(3.5rem,14vw,12rem)] leading-[0.9]` | Anton | 400 | 0.9 | `-0.02em` (`tracking-tight`) | UPPERCASE |
| H2 scene heading | `font-display text-[clamp(2.25rem,7vw,6rem)] leading-[0.95]` | Anton | 400 | 0.95 | `-0.01em` | UPPERCASE |
| H3 kartu | `text-[clamp(1.125rem,2vw,1.5rem)] leading-[1.1]` | Inter | 600 | 1.1 | `0` | UPPERCASE opsional |
| Outlined number 01–04 | `font-display text-[clamp(4rem,16vw,13rem)] leading-[0.85]` | Anton | 400 | 0.85 | `-0.02em` | tabular-nums |
| Eyebrow | `text-xs uppercase tracking-[0.24em]` (`text-accent-400`) | Inter | 600 | 1 | 0.24em | UPPERCASE |
| Body | `text-base leading-[1.6]` (`text-text-muted`) | Inter | 400 | 1.6 | `0` | normal |
| Body kecil/caption | `text-sm leading-[1.5]` | Inter | 400 | 1.5 | `0` | normal |
| Counter/tabular | `tabular-nums text-sm` | Inter | 600 | 1 | `0.06em` | normal |

**Aturan UPPERCASE:** hanya untuk (a) display/heading, (b) eyebrow, (c) label tombol pill & nav, (d) wordmark footer. **Tidak** untuk body/paragraf (keterbacaan). Heading display selalu `text-transform: uppercase`.

**AccentDot** = kotak aksen kecil (mis. `12px × 12px`, `rounded-[2px]`, `bg-accent-400`) ditempatkan di akhir headline (inline, baseline-aligned). Lihat §4.4.

---

## 3. Spesifikasi Per Scene 1–9 (Deck)

### 3.0 Arsitektur deck (kontrak perilaku)

```
<div data-deck-track style="height: calc(var(--scene-count,9) * 100svh)">
  <div class="sticky top-0 h-[100svh] overflow-hidden">        <!-- viewport -->
    <ProgressBar />                                            <!-- z-progress -->
    <SceneNavDots />                                           <!-- z-dots, kanan -->
    <SceneCounter />                                           <!-- "01 / 09" -->
    <section data-scene="1" class="absolute inset-0 z-scene">…</section>
    … sampai data-scene="9"
    <SceneRevealEdge />                                        <!-- garis 2px aksen bercahaya -->
  </div>
</div>
```

- **Reveal scene baru:** `clip-path: inset(0 0 var(--reveal,100%) 0)` turun dari atas; muka reveal = garis `2px solid var(--accent-400)` + `box-shadow: 0 0 24px var(--accent-glow)`.
- **Konten scene:** `translateY(16vh) → 0` mengikuti progres lokal scene (parallax).
- **Scene lama:** `translateY(-10vh) scale(.95)` + overlay `bg-bg/72`.
- **Stagger elemen:** atribut `data-t="a,b"` (progres lokal 0..1). Elemen aktif bila `p >= a`; opacity/terjemahan diinterpolasi pada `[a,b]`.
- **Snap assist:** saat scroll berhenti dan progres lokal ∈ [0.42, 0.58], snap ke batas scene terdekat (programmatic, bukan hijack).
- **Progressive enhancement:** gaya absolut/clip-path hanya bila `html.deck` (dipasang JS). Tanpa JS → flat, lihat §6.

### Scene 1 — IDENTITY (Hero)
- **Tujuan pengguna:** kenali siapa ini & proposisi dalam < 3 detik.
- **Sumber:** `ProfileTemplates.tsx:15-37`, `Profile.tsx:13-29`.
- **Layout:** grid 12 kolom; kiri 7 kolom = eyebrow + nama 2 baris + AccentDot + 1 baris tagline + 2 CTA; kanan 5 kolom = potret **full-bleed bertint** (`mask-image` gradien + overlay `bg-accent-400/12` + `mix-blend-luminosity`).
- **Komponen:** `SectionEyebrow`, `SectionHeading`, `AccentDot`, `Button` (primary pill + ghost), `PortraitTint`.
- **State:** default; `Button` hover/active/focus; potret `loading` = placeholder `bg-surface-2` shimmer; `error` = avatar fallback inisial.
- **Stagger `data-t`:** eyebrow `0.05,0.15` · nama baris 1 `0.10,0.28` · nama baris 2 `0.16,0.34` · AccentDot `0.34,0.40` · tagline `0.30,0.44` · CTA `0.38,0.52` · potret `0.12,0.44`.
- **Microcopy:** eyebrow `SOFTWARE DEVELOPER · BCA` ; nama `FAUZI` / `SEPTIANS` · tagline `Membangun antarmuka web yang cepat, aksesibel, dan rapi.` ; CTA `LIHAT KARYA` + `UNDUH CV`.

### Scene 2 — ABOUT + SKILL BARS
- **Tujuan:** pahami fokus & kompetensi teknis secara terukur.
- **Sumber:** `Profile.tsx:23-28`, `SkillTemplates.tsx:16-34`, `skill-data.ts` (35 item; tampilkan 6 bar).
- **Layout:** 2 kolom (40/60). Kiri: heading + paragraph. Kanan: 6 `ProgressBar` ber-label + counter persen (`tabular-nums`), berisi berurutan.
- **Komponen:** `SectionHeading`, `ProgressBar`, `Badge` (tag skill).
- **State:** default; bar `idle → filling → done`; hover label `text-accent-400`; empty (jika data kosong) → teks "Belum ada data skill."
- **Stagger `data-t`:** heading `0.18,0.32` · paragraph `0.24,0.40` · bar1 `0.30,0.44` · bar2 `0.33,0.47` · bar3 `0.36,0.50` · bar4 `0.39,0.53` · bar5 `0.42,0.56` · bar6 `0.45,0.59` · tags `0.50,0.62`.
- **Microcopy:** eyebrow `TENTANG` ; heading `NGODING RAPI, / NGIRIM CEPAT` (2 baris + AccentDot) ; label bar: `React & Next.js 95%` dst.

### Scene 3 — ETHOS (Why Hire Me)
- **Tujuan:** alasan kolaborasi; diferensiasi kepribadian kerja.
- **Sumber:** `HireMeTemplates.tsx:12-21`, `hireme-data.ts:3-27` (4 item: Workaholic, Curious, Communicative, Confident).
- **Layout:** 4 kartu grid `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`, ikon Lucide (dari `hireme-data.ts:1`).
- **Komponen:** `Card`, `SectionHeading`, ikon.
- **State:** default/hover (border → `accent-400/60`, naik 2px); focus-visible ring; tidak ada error.
- **Stagger `data-t`:** heading `0.18,0.30` · kartu1 `0.26,0.38` · kartu2 `0.30,0.42` · kartu3 `0.34,0.46` · kartu4 `0.38,0.50`.
- **Microcopy:** eyebrow `KENAPA SAYA` ; heading `KERJA, BUKAN / SEKADAR HADIR` ; kartu: judul + deskripsi dari data (tetap Inggris atau diterjemahkan — lihat open question Q4).

### Scene 4 — FEATURED WORK (2×2)
- **Tujuan:** lihat bukti karya; jalur ke repo/demo.
- **Sumber:** `PortofolioTemplates.tsx:10-19`, `AnimatedPortofolioList.tsx:23-56`, `portofolio-data.json` (7 item → top 4 di grid; sisa via "Lihat semua").
- **Layout:** grid `2×2`, kartu image-first 16:10, tag chips, judul + 1 baris deskripsi, overlay aksi (web/github) saat hover.
- **Komponen:** `Card` (media), `Badge` (kategori/tag), `Button` (icon-circle untuk web/github), `AccentDot` pada heading.
- **State:** default/hover (zoom gambar `scale 1.03`, aksi muncul); focus-visible pada aksi; loading = skeleton `bg-surface-2`; error gambar = fallback gradien; empty = "Belum ada proyek dipublikasikan."
- **Stagger `data-t`:** heading `0.16,0.28` · k1 `0.24,0.38` · k2 `0.28,0.42` · k3 `0.32,0.46` · k4 `0.36,0.50` · CTA `0.44,0.56`.
- **Microcopy:** eyebrow `KARYA PILIHAN` ; heading `PROYEK YANG / SAYA BANGUN` ; CTA `SEMUA PROYEK (7)`.

### Scene 5 — EXPERIENCE (Timeline)
- **Tujuan:** percaya pada rekam jejak & dampak terukur.
- **Sumber:** `ExperienceTemplates.tsx:12-31`, `ExperienceCard.tsx:30-235`, `experience-data.ts:10-67` (3 item).
- **Layout:** rail vertikal kiri (garis `1px border-border`, node `bg-accent-400`), 3 entri; tiap entri: perusahaan + role + period chip + ≤3 bullet highlight (dengan angka dampak).
- **Komponen:** `Card`, `Badge` (type: Full-time/Internship), `SectionHeading`, `OutlinedNumber` kecil untuk indeks entri.
- **State:** default/expanded (bila bullet >3 → toggle "Lihat 3 lagi", aksesibel, bukan warna-only); focus-visible; collapsed default.
- **Stagger `data-t`:** heading `0.16,0.28` · e1 `0.24,0.40` · e2 `0.30,0.46` · e3 `0.36,0.52` · toggle `0.50,0.60`.
- **Microcopy:** eyebrow `PENGALAMAN` ; heading `REKAM JEJAK` ; toggle `LIHAT 3 LAGI` / `SEMBUNYIKAN`.

### Scene 6 — PROCESS 01–04
- **Tujuan:** pahami cara kerja (klik mental dengan cara kerja bank fintech).
- **Sumber:** `[ASUMSI]` konten proses **belum ada** di repo; diturunkan dari `experience-data.ts:19-23` (kualitas rilis, performance, prefetching, debugging end-to-end).
- **Layout:** 4 item berbaris; **OutlinedNumber** raksasa outlined (`-webkit-text-stroke: 1px var(--color-border)`, fill transparan, hover fill `accent-400`) + judul + 1 baris.
- **Komponen:** `OutlinedNumber`, `SectionHeading`, `AccentDot`.
- **State:** default/aktif (nomor fill aksen saat menjadi item paling terlihat), tidak ada loading/error (konten statis).
- **Stagger `data-t`:** heading `0.16,0.28` · n01 `0.24,0.36` · n02 `0.28,0.40` · n03 `0.32,0.44` · n04 `0.36,0.48`.
- **Microcopy:** eyebrow `CARA KERJA` ; heading `PROSES 4 LANGKAH` ; item: `01 PETAKAN`, `02 BANGUN`, `03 UJI`, `04 UKUR` (masing-masing 1 baris, mis. "Petakan requirement → state → edge case sebelum menulis UI.").

### Scene 7 — AWARDS / CERTIFICATION GRID
- **Tujuan:** validasi kredensial eksternal.
- **Sumber:** `CertificationTemplates.tsx:10-17`, `PaginatedCertificationList.tsx:13-31`, `certificates-data.json` (7 item).
- **Layout:** grid `3×2 + 1`, kartu kompak (logo/platfrom + judul + platform + 1 baris) → lebih ringkas dari kartu portofolio (tanpa lens).
- **Komponen:** `Card`, `Badge` (platform), `Button` (ghost "Lihat"), `SectionHeading`.
- **State:** default/hover (border aksen); loading skeleton; error = fallback teks; empty = "Belum ada sertifikasi."
- **Stagger `data-t`:** heading `0.16,0.28` · c1 `0.22,0.34` · c2 `0.25,0.37` · c3 `0.28,0.40` · c4 `0.31,0.43` · c5 `0.34,0.46` · c6 `0.37,0.49` · c7 `0.40,0.52`.
- **Microcopy:** eyebrow `PENGHARGAAN & SERTIFIKASI` ; heading `KREDENSIAL` ; aksi `VERIFIKASI`.

### Scene 8 — TESTIMONIAL (kutipan besar)
- **Tujuan:** bukti sosial / suara pihak lain.
- **Sumber:** `[ASUMSI]` belum ada data testimoni di repo; bila kosong, fallback ke **pernyataan diri** dari `Profile.tsx:23-28` + `experience-data.ts` sebagai quote editorial. (Lihat Q5.)
- **Layout:** satu blok kutipan besar ber-quote-mark outlined, atribusi (nama · peran · perusahaan), di samping 2 thumbnail video pilihan dari `blog-data.json` (5 item) sebagai "Journal".
- **Komponen:** `SectionHeading`, `Card` (media), `AccentDot`, `Marquee` (band).
- **State:** default; video = `loading` poster skeleton, `error` fallback thumbnail; empty testimoni → tampilkan quote fallback (tanpa layout shift).
- **Stagger `data-t`:** heading `0.16,0.28` · quote-mark `0.22,0.32` · quote `0.26,0.42` · atribusi `0.40,0.50` · video1 `0.44,0.56` · video2 `0.48,0.60`.
- **Microcopy:** eyebrow `KATA MEREKA` ; kutipan fallback: `"Ia mengubah feature kompleks menjadi antarmuka yang sederhana — dan mengukur hasilnya."` ; label video `JOURNAL · EPISODE 3`.

### Scene 9 — CONTACT PANEL + FOOTER WORDMARK
- **Tujuan:** hubungi/anjak kerja; akhiri dengan identitas.
- **Sumber:** `PromotionTemplates.tsx:62-93`, `SocialMediaTemplates.tsx:26-41`, `SocialMedia.tsx:27-115`, `FooterTemplates.tsx:8-25`, `credential-data.json`.
- **Layout:** panel tengah (glass `bg-surface` + border) berisi headline ajakan + 2 CTA (`Email Saya`, `Unduh CV`) + baris ikon sosial (4 icon-circle: LinkedIn/GitHub/Instagram/Email, klik = copy + toast). Di bawah: **footer wordmark raksasa** `FAUZI SEPTIONS`/`FAUZISEPTIANS` full-width, outlined, plus baris legal.
- **Komponen:** `Card` (panel), `Button` (primary pill + ghost), `Field` (opsional form kontak cepat — lihat Q6), `Marquee` (wordmark).
- **State:** default; copy → toast sukses `handle` (bukan warna-only, sertakan ikon + teks); form (bila ada) `idle/validating/invalid/submitting/success/error`.
- **Stagger `data-t`:** heading `0.16,0.28` · panel `0.24,0.40` · CTA `0.34,0.48` · social `0.40,0.54` · wordmark `0.50,0.70` · legal `0.62,0.72`.
- **Microcopy:** eyebrow `MARI BERKOLABORASI` ; heading `PUNYA PERAN / UNTUK SAYA?` ; CTA `EMAIL SAYA` + `UNDUH CV` ; toast `Alamat email disalin.` ; legal `© 2026 Fauzi Septians`.

### 3.1 Band Marquee Stack (persisten antar scene)
- **Sumber:** `SpacerTextTemplate.tsx:10-23`, `MarqueeText.tsx:5-19`, `Marquee` (`marquee.tsx`).
- **Peran:** band tipis (bukan scene) yang muncul di antara Scene 2→3 dan 6→7; 2 baris berlawanan arah; teks outlined token (`-webkit-text-stroke: 1px var(--color-border)`) dengan item aksen `bg-accent-400` untuk pemisah.
- **A11y:** `aria-hidden="true"` (dekoratif), **pause on hover** dan **pause via tombol** (lihat §4.9), hormati reduced-motion (statis).

---

## 4. Dokumentasi Komponen Reusable

Format: Varian · Ukuran · State · Token · Do/Don't · Aksesibilitas.

### 4.1 Button
- **Varian:** `primary` (pill aksen) · `ghost` (outline permukaan) · `icon-circle`.
- **Ukuran:** `sm` (h 40px, px 16) · `md` (h 48px, px 24) · `lg` (h 56px, px 32). **Semua ≥ 44px** pada `md`/`lg`; `icon-circle` = `size 44px` minimum.
- **State:** default · hover (`bg-accent-500`, gambar panah geser 4px) · active (`bg-accent-600`) · focus-visible (`ring-2 ring-accent-400 ring-offset-2 ring-offset-bg`) · disabled (`opacity-.5`, `pointer-events-none`) · loading (spinner aksen + label tetap, `aria-busy`).
- **Token:** `bg-accent-400`, `text-on-accent`, `hover:bg-accent-500`, `active:bg-accent-600`, `focus-visible:ring-accent-400`, `rounded-pill`, `font-body font-semibold uppercase tracking-[0.08em]`.
- **Do:** satu tombol `primary` per scene. **Don't:** dua `primary` bersaing; jangan hapus label saat `icon-circle` tanpa `aria-label`.
- **A11y:** elemen `<button>`/`<a>` asli; label teks (lihat §5); ukuran ≥44px; loading tidak menghapus nama aksi.
- **Implementasi:** perluas `src/components/ui/button.tsx` (saat ini `cva` variant `default/outline/ghost/…`, `button.tsx:10-30`) — ganti `bg-primary`/`ring-ring` (baris 8,12) dengan token aksen baru; tambah varian `primary|ghost|icon-circle` ukuran `sm|md|lg`.

### 4.2 SectionEyebrow
- **Varian:** `default` (teks aksen) · `with-rule` (garis pendek di depan).
- **Ukuran:** `text-xs tracking-[0.24em] uppercase`, satu baris.
- **State:** statis (tidak interaktif).
- **Token:** `text-accent-400`, `font-body font-semibold`.
- **Do:** singkat (≤4 kata), selalu di atas heading. **Don't:** jangan pakai sebagai link; jangan >1 per scene.
- **A11y:** teks nyata (bukan gambar/::before-only); kontras `accent-400` vs `bg` = **10.09:1**.

### 4.3 SectionHeading
- **Varian:** `hero` (nama raksasa) · `scene` (H2) · `compact` (H3).
- **Ukuran:** sesuai §2.2 (`clamp`, `leading-0.9–0.95`, UPPERCASE).
- **State:** statis. Bila reveal deck: `translateY` + `clip-path` per `data-t`.
- **Token:** `font-display text-text leading-[0.95] tracking-tight uppercase`.
- **Do:** baris dipisah manual (`<br/>` via `\n`) untuk kontrol 2-baris; akhiri dengan `<AccentDot/>`. **Don't:** jangan pakai heading display untuk paragraf panjang.
- **A11y:** gunakan `<h1>` sekali (scene 1), `<h2>` per scene (hierarki skema dokumen tetap benar meski scene disusun absolute).

### 4.4 AccentDot
- **Varian:** `sm` (8×8) · `md` (12×12, default) · `pulse` (denyut halus, dimatikan saat reduced-motion).
- **Ukuran:** kotak `rounded-[2px]`, `bg-accent-400`, inline-block baseline-aligned, margin-left 0.4ch.
- **State:** statis; hover (non-interaktif) tidak berlaku.
- **Token:** `bg-accent-400`, `shadow-glow` opsional.
- **Do:** hanya satu per heading. **Don't:** jangan jadikan pembawa makna tunggal/status.
- **A11y:** `aria-hidden="true"` (dekoratif murni).

### 4.5 Card
- **Varian:** `media` (karya/certificate) · `stat` (angka dampak) · `panel` (kontak/glass) · `quote`.
- **Ukuran:** padding `p-6`; radius `rounded-lg` (24px) untuk panel, `rounded-md` (14) untuk media.
- **State:** default · hover (border `accent-400/60`, `translateY(-2px)`, durasi `--motion-base`) · focus-within (ring pada kartu interaktif) · loading (skeleton `bg-surface-2` + shimmer) · error · empty.
- **Token:** `bg-surface`, `border border-border`, `text-text`, `text-text-muted`, `rounded-lg`, `shadow-glow` (khusus panel).
- **Do:** media-image-first; gunakan `next/image` dengan `sizes`. **Don't:** jangan `z-99999` ad hoc (temuan F11, `Card.tsx:36,46`) — pakai `z-[var(--z-overlay)]`.
- **A11y:** kartu interaktif = satu tautan bersih (jangan tautan bersarang); `aria-label` deskriptif pada aksi; kontras judul ≥ 4.5:1.

### 4.6 ProgressBar (skill + scroll)
- **Varian:** `skill` (label + nilai + counter) · `scroll` (progress deck di header).
- **Ukuran:** tinggi `6px` (skill) / `2px` (scroll, full-width). Track `bg-surface-2`, fill `bg-accent-400`.
- **State:** `idle` (0%) · `filling` (animasi; counter `tabular-nums` naik) · `done` (100%; counter diam) · `loading` (indeterminate, hanya di scroll bar saat inisialisasi).
- **Token:** `bg-accent-400`, `bg-surface-2`, radius pill.
- **Do:** sertakan **angka persen** (bukan warna saja). **Don't:** jangan pakai bar untuk status error/sukses tanpa teks.
- **A11y:** `role="progressbar"` `aria-valuenow/min/max` `aria-label="{Skill} proficiency"`, `aria-valuetext="95 persen"`; reduced-motion → langsung ke nilai akhir (tanpa animasi).

### 4.7 OutlinedNumber (01–04)
- **Varian:** `outline` (default) · `filled` (aktif/hover).
- **Ukuran:** `clamp(4rem,16vw,13rem)`, `leading-[0.85]`, `tabular-nums`.
- **State:** default (stroke `border`, fill transparan) · hover/aktif (fill `accent-400`) · non-aktif (opacity 0.4).
- **Token:** `-webkit-text-stroke: 1px var(--color-border)`, `color: transparent`; fill → `text-accent-400` `-webkit-text-stroke: 0`.
- **Do:** maksimal 1 digit-pasang per layar; gunakan sebagai penanda urutan proses. **Don't:** jangan jadikan satu-satunya penyampai "langkah aktif" (sertakan judul).
- **A11y:** teks nyata, `aria-hidden` bila murni dekoratif (judul langkah tetap ada sebagai teks).

### 4.8 Marquee
- **Varian:** `horizontal` (default) · `horizontal-reverse` · `vertical`.
- **Ukuran:** durasi `--duration:40s` (band) / `60s` (skill).
- **State:** running · paused (hover) · paused (tombol) · stopped (reduced-motion).
- **Token:** `[--gap:1rem]`, teks `font-display text-transparent` + stroke `var(--color-border)`, aksen item `bg-accent-400`.
- **Do:** `pauseOnHover`; sediakan tombol pause untuk konten teks bermakna. **Don't:** jangan taruh konten yang wajib dibaca tanpa versi statis/accessible name.
- **A11y:** dekoratif → `aria-hidden="true"`; bila bermakna → `role="marquee"` + kontrol pause (WCAG 2.2.2, "Pause, Stop, Hide").
- **Implementasi:** `marquee.tsx:36-73` sudah ada `reverse/pauseOnHover/vertical/repeat` — tambah prop `paused` + tombol kontrol.

### 4.9 Field (label form kontak)
- **Varian:** `text` · `email` · `textarea`.
- **Ukuran:** tinggi min 48px; radius `rounded-md`.
- **State:** `idle` · `focus` (ring aksen) · `filled` · `invalid` (border `#E05B5B` **[ASUMSI] warna danger perlu token baru** + ikon + pesan teks) · `disabled` · `submitting`.
- **Token:** `bg-surface-2`, `border-border`, `text-text`, `placeholder:text-text-muted`, `focus-visible:ring-accent-400`.
- **Do:** **label selalu terlihat di atas field** (bukan placeholder-as-label). **Don't:** jangan mengandalkan warna untuk error; sertakan ikon + teks.
- **A11y:** `<label for>` terkait; `aria-invalid`, `aria-describedby` ke pesan error; pesan error spesifik; `autocomplete` tepat.

**Komponen `AccentText` (pengganti `AuroraText`):** gradient `linear-gradient(135deg, var(--accent-200), var(--accent-500))` `bg-clip-text text-transparent`; mempertahankan pola `sr-only` + `aria-hidden` dari `aurora-text.tsx:29-36` (bagus untuk screen reader) — tetapi warna dari token, bukan hex.

---

## 5. Aksesibilitas — WCAG 2.2 AA

### 5.1 Rasio kontras (dihitung, bukan estimasi)

Rumus WCAG: `(L1+0.05)/(L2+0.05)`, luminans relatif sRGB.

| Pasangan | Rasio | Ambang | Status |
|---|---|---|---|
| `--accent-400 #6CC3FF` vs `--color-bg #0B0D10` | **10.09 : 1** | ≥4.5 (teks) / ≥3 (UI) | ✅ Lulus jauh |
| `--accent-400 #6CC3FF` vs `--on-accent #06121C` | **9.80 : 1** | ≥4.5 | ✅ Lulus |
| `--on-accent #06121C` vs `--accent-400 #6CC3FF` (teks di atas tombol) | **9.80 : 1** | ≥4.5 | ✅ Lulus |
| `--on-accent #06121C` vs `--accent-500 #3FAEFA` (hover) | **7.78 : 1** | ≥4.5 | ✅ Lulus |
| `--on-accent #06121C` vs `--accent-600 #1E8FE0` (pressed) | **5.45 : 1** | ≥4.5 | ✅ Lulus |
| `--color-text #F4F7FA` vs `--color-bg #0B0D10` | **18.10 : 1** | ≥4.5 | ✅ |
| `--color-text #F4F7FA` vs `--color-surface #12161B` | **16.89 : 1** | ≥4.5 | ✅ |
| `--color-text-muted #9AA7B5` vs `--color-bg #0B0D10` | **7.94 : 1** | ≥4.5 | ✅ |
| `--color-text-muted #9AA7B5` vs `--color-surface #12161B` | **7.41 : 1** | ≥4.5 | ✅ |
| `--accent-400 #6CC3FF` vs `--color-surface #12161B` | **9.42 : 1** | ≥4.5 | ✅ |
| `--accent-400 #6CC3FF` vs `--color-surface-2 #181D24` | **8.78 : 1** | ≥4.5 | ✅ |
| `--accent-300 #9AD6FF` vs `--color-bg` | **12.45 : 1** | — | ✅ |
| `--accent-200 #BFE6FF` vs `--color-bg` | **14.80 : 1** | — | ✅ |
| `--accent-500 #3FAEFA` vs `--color-bg` | **8.01 : 1** | — | ✅ |
| `--color-border` (≈ `#24272C` efektif) vs `--color-bg` | ≈ **1.3 : 1** | ≥3 (batas UI bermakna) | ⚠️ **Bukan** batas dekoratif yang aman untuk "komponen UI penting" — hanya boleh sebagai pemisah halus. Batas interaktif harus ber-aksen (`accent-400` → 10.09:1). |

**Kesimpulan:** semua pasangan teks lulus AA (bahkan AAA untuk teks normal). `--color-border` **tidak boleh** menjadi satu-satunya penanda batas kontrol interaktif — gunakan aksen.

### 5.2 Fokus
- `:focus-visible` global: `outline: 2px solid var(--color-accent-400); outline-offset: 2px;` **plus** `box-shadow: 0 0 0 4px var(--accent-glow)` (tetap terlihat di latar gelap).
- Jangan `outline:none` tanpa pengganti. `button.tsx:8` memakai `focus-visible:ring-ring` sementara `--ring` tidak ada (F6) — **wajib** didefinisikan/diganti ke `accent-400`.
- Urutan fokus mengikuti DOM; scene absolute **tidak** mengubah urutan baca (semua scene tetap dalam satu aliran dokumen).
- Skip link "Lewati ke konten" di paling atas (target `#scene-1`).

### 5.3 Target sentuh & ukuran
- Semua kontrol interaktif ≥ **44×44 px** (WCAG 2.2 AA 2.5.8): tombol, dot nav (dengan padding invisible), ikon sosial, toggle suara.
- Jarak antar target ≥ 8px.

### 5.4 Label form
- **Label selalu terlihat**, bukan placeholder (`Field`, §4.9). Placeholder hanya contoh format.
- Pesan error spesifik + `aria-describedby`; `aria-invalid`; kembalikan fokus ke field bermasalah.

### 5.5 Reduced motion
- `@media (prefers-reduced-motion: reduce)`: **nonaktifkan deck** (→ flat), matikan parallax/marquee/pulse/bounce, ganti reveal jadi transisi opacity 0ms→ (atau tanpa animasi). Infinite animation di `CardHire.tsx:20` (`animate-bounce`) & `ExperienceCard.tsx:57-67` (pulsing ring) harus dimatikan.
- Sediakan juga toggle sound/motion tidak diperlukan; cukup ikuti OS.

### 5.6 Warna bukan satu-satunya pembawa status
- Status skill/tag/type: sertakan **teks/label** ("Full-time", "95%", "Terverifikasi"), bukan hanya beda warna.
- State error field: ikon + pesan. State aktif dot nav: `aria-current="step"` + bentuk (bukan hanya warna).
- Marquee "running": sediakan kontrol (bukan indikasi warna).

### 5.7 Lain-lain (WCAG 2.2 spesifik)
- **2.4.11 Focus Not Obscured:** header fixed & dots **tidak** boleh menutupi elemen terfokus → `scroll-margin-top` pada target, fokus tidak di area yang tertutup overlay.
- **2.5.7 Dragging Movements:** deck tidak butuh drag; navigasi = klik/scroll/keyboard.
- **3.3.8 Accessible Authentication:** tidak ada auth — N/A.
- Bahasa dokumen `lang="en"` saat ini (`layout.tsx:24`); konten microcopy campur ID/EN → lihat Q4.

---

## 6. UX: Deck vs Flat

### 6.1 Kapan deck aktif
Deck (sticky 100svh + 9 scene absolute) aktif **hanya jika ketiga syarat terpenuhi**:
1. JS aktif (`html.deck` dipasang script setelah mount),
2. `matchMedia('(min-width: 820px)')` benar,
3. `matchMedia('(prefers-reduced-motion: reduce)')` **tidak** match.

Sebaliknya → **flat fallback**.

### 6.2 Flat fallback (wajib)
- Layout vertikal normal: `flex flex-col gap-24` dalam `max-w-6xl`, semua 9 seksi tersusun berurutan, **semua konten terlihat** tanpa JS.
- Tidak ada `opacity:0`/`visibility:hidden`/`clip-path` di markup server. (Perbaikan F3: `AnimatedSection.tsx:24-26` `initial={{opacity:0,y:50}}` harus diubah agar **default CSS = terlihat**; animasi ditambahkan via kelas `html.deck` saja.)
- Tidak ada layout shift saat JS menghidupkan deck (deck mengambil alih setelah `DOMContentLoaded`, konten sudah render).

### 6.3 Konten scene lebih tinggi dari viewport
- **Aturan utama:** budget konten per scene ≤ 100svh (batasi jumlah item: 4 kartu, 6 bar, 7 sertifikasi ringkas).
- Bila tetap lebih tinggi: scene mendapat **area gulir internal** (`overflow-y:auto`, `overscroll-behavior:contain`) dengan `tabindex="0"` + `role="region"` + `aria-label` scene, scrollbar terlihat, dan hint "gulir di dalam". Roda/PageDown menggerakkan scene internal dulu; setelah mentok baru pindah scene.
- Untuk item banyak (portofolio 7, blog 5): gunakan "lihat semua" → membuka **flat view** (bukan menumpuk di scene).
- Fokus keyboard tidak boleh terjebak: Tab keluar dari area gulir internal tetap berjalan.

### 6.4 Affordance (tahu cara scroll)
- Progress bar aksen di atas + counter `01 / 09` (berubah saat piksel-scroll) + dot vertikal kanan (`aria-current="step"`) + chevron "gulir" halus di bawah-tengah.
- Hint sekali muncul: `GULIR UNTUK LANJUT` (fade setelah interaksi/gulir pertama).
- Setiap scene punya `id` (hash deep link `#work`, `#experience`, …) yang selaras dengan header/dots.

### 6.5 Keyboard (tanpa menjebak fokus)
| Tombol | Perilaku |
|---|---|
| `Space` / `PageDown` / `ArrowDown` | maju 1 scene (increment target scroll `100svh`, `scroll-behavior:smooth`) — **kecuali** fokus sedang di dalam area gulir internal / kontrol interaktif (marquee, form) → biarkan default. |
| `PageUp` / `ArrowUp` | mundur 1 scene (aturan sama). |
| `Home` / `End` | ke scene pertama / terakhir. |
| `Tab` / `Shift+Tab` | **tidak pernah** dicegat; urutan fokus = urutan DOM semua scene. |
| `Enter`/`Space` pada dot nav | lompat ke scene tersebut (`scrollIntoView`). |
- Tidak ada `preventDefault` global pada `keydown` saat target elemen interaktif.
- `focus-visible` selalu aktif setelah navigasi keyboard.
- Snap assist hanya saat scroll **berhenti** dan hanya di zona [0.42,0.58] progres lokal; jika pengguna bergerak cepat, snap dilewati.

### 6.6 Sound (opsional)
- Default **MATI**. Toggle aksesibel (`<button aria-pressed>`, label "Suara: nonaktif") di header; sintesis **Web Audio API** (oscillator/gain), bukan berkas audio. Persistensi preferensi di `localStorage`. Tidak pernah autoplay.

---

## 7. Kepatuhan 8 Golden Rules (Shneiderman)

| # | Aturan | Keputusan desain konkret di revamp |
|---|--------|-------------------------------------|
| 1 | Strive for consistency | Satu set token (§1) → semua scene pakai `bg-surface/text-text/accent-400`; satu komponen Button/Card/Heading dengan varian tetap; aksen tunggal (hapus rainbow: F2). |
| 2 | Seek universal usability | Flat fallback < 820px + reduced-motion + no-JS; keyboard lengkap (§6.5); kontras AA (§5.1); dot nav + counter = shortcut expert, hash deep link = help. |
| 3 | Offer informative feedback | Hover/active/focus state pada semua kontrol; hover kartu naik border aksen; copy-sosial → toast `Alamat email disalin.`; progress skill mengisi dengan counter angka. |
| 4 | Design dialogs to yield closure | Deck berakhir di Scene 9 dengan panel kontak + footer wordmark; toast/`success` state menyatakan aksi selesai; counter `09 / 09` menandakan akhir. |
| 5 | Prevent errors | Tombol eksternal pakai `rel`+label jelas; form kontak validasi inline dengan pesan spesifik; CTA utama tunggal per scene; snap assist mencegah "nyangkut" di zona transisi. |
| 6 | Permit easy reversal | Dot nav & header bisa mundur kapan saja; expand/collapse experience reversible; tidak ada aksi destruktif; toggle suara bisa dimatikan lagi. |
| 7 | Keep users in control | Scroll tidak di-hijack (snap hanya saat berhenti di zona sempit); `prefers-reduced-motion` → flat; marquee bisa dipause; sound default mati; Tab tidak pernah dicegat. |
| 8 | Reduce short-term memory load | Semua seksi punya eyebrow + heading konsisten; counter `01 / 09` & dot nav = orientasi; label skill menampilkan nama + persen (tidak perlu mengingat); info kunci per scene ≤ 6 item. |

---

## 8. Format Standar — Ringkasan & Handoff

### 8.1 Spesifikasi Layar (template terisi, contoh Scene 4)
```
Layar/Fitur : Scene 4 — Featured Work (2×2)
User Story  : [ASUMSI] Sebagai rekruter, saya ingin menilai kualitas karya dalam sekali lihat.
Tujuan Pengguna: Melihat bukti karya terbaik & membuka repo/demo.
User Flow   : Hero → About → Ethos → Featured Work → (klik kartu → repo/web)
Komponen    : Card(media), Badge, Button(icon-circle), SectionHeading, AccentDot
State       : default | hover | focus-visible | loading(skeleton) | error(media) | empty
Golden Rules: #1 (konsisten), #3 (feedback hover), #8 (maks 4 item)
Aksesibilitas: kontras ≥4.5; target aksi ≥44px; label tautan deskriptif; keyboard.
Microcopy   : eyebrow "KARYA PILIHAN"; heading "PROYEK YANG / SAYA BANGUN"; CTA "SEMUA PROYEK (7)".
```

### 8.2 Ringkasan Scene
| # | Scene | Sumber komponen lama | data-t heading | Komponen kunci |
|---|-------|----------------------|----------------|----------------|
| 1 | Identity Hero | `ProfileTemplates.tsx`, `Profile.tsx` | 0.05–0.34 | Eyebrow, Heading, AccentDot, Button |
| 2 | About + Skill Bars | `SkillTemplates.tsx`, `skill-data.ts` | 0.18–0.32 | ProgressBar, Badge |
| 3 | Ethos | `HireMeTemplates.tsx`, `hireme-data.ts` | 0.18–0.30 | Card, ikon |
| 4 | Featured Work 2×2 | `PortofolioTemplates.tsx`, `portofolio-data.json` | 0.16–0.28 | Card(media), Button(icon) |
| 5 | Experience | `ExperienceTemplates.tsx`, `experience-data.ts` | 0.16–0.28 | Card, Badge, OutlinedNumber |
| 6 | Process 01–04 | `[ASUMSI]` turunan `experience-data.ts` | 0.16–0.28 | OutlinedNumber |
| 7 | Awards/Certification | `CertificationTemplates.tsx`, `certificates-data.json` | 0.16–0.28 | Card, Badge |
| 8 | Testimonial + Journal | `blog-data.json` (+quote fallback) | 0.16–0.28 | Card(quote/media), Marquee |
| 9 | Contact + Footer Wordmark | `PromotionTemplates.tsx`, `SocialMedia*.tsx`, `FooterTemplates.tsx` | 0.16–0.28 | Card(panel), Field, Button, Marquee |
| — | Band Marquee Stack | `SpacerTextTemplate.tsx`, `MarqueeText.tsx` | — | Marquee |

### 8.3 Handoff ke technical-writer-engineer
```
Dari   : uiux-engineer
Ke     : technical-writer-engineer
Tujuan : Implementasikan token & komponen; bangun mekanika deck + flat fallback.
Hasil  : Token §1 (blok globals.css siap tempel), skala tipografi §2, spesifikasi 9 scene §3, dokumentasi komponen §4, a11y §5, perilaku deck §6.
Kebutuhan data : portofolio(7), sertifikasi(7), experience(3), skill(35), hireme(4), blog(5), credential(4). Tidak ada API baru diperlukan. [ASUMSI] testimoni & proses 01–04 belum ada di repo (lihat Q2, Q5).
Pertanyaan/Keputusan :
 - Q1: `--ring`/varian danger (#E05B5B?) perlu token baru di luar daftar user? (F6, §5.2)
 - Q2: Sumber konten Process 01–04 (buat baru / turunkan dari data experience)?
 - Q3: Apakah `FeatureTemplates` Blog & Promotion tetap sebagai halaman terpisah atau diserap ke Scene 8/9?
 - Q4: Bahasa microcopy final (ID vs EN) — `lang` dokumen saat ini "en" (`layout.tsx:24`).
 - Q5: Sumber testimoni (butuh data nyata) atau fallback pernyataan diri?
 - Q6: Form kontak cepat (email server action) atau cukup `mailto:` seperti sekarang (`PromotionTemplates.tsx:87-92`)?
```

### 8.4 Pertanyaan terbuka & trade-off desain
1. **Deck vs mobile usability:** deck dimatikan < 820px → pengalaman desktop & mobile berbeda; risiko "dua produk". Mitigasi: desain flat = versi yang sama tanpa scene swap, bukan tampilan inferior.
2. **Hilangnya light mode:** target dark-only bertabrakan dengan `defaultTheme="dark" + enableSystem + toggle` (`layout.tsx:26-31`; `Navbar.tsx:104-106,126`). Keputusan: pertahankan toggle atau hapus? Menghapus = lebih fokus & konsisten, tetapi menghilangkan preferensi sebagian pengguna. **[ASUMSI]** dark-only diterima.
3. **Kehilangan aksen aurora/rainbow:** bagian dari identitas lama (`aurora-text.tsx`, `scrollbar.css`, `gradient.css`). Menghapusnya = kehilangan "wow", tetapi memenuhi aturan nol hex + kontras terjamin.
4. **Font Anton (single weight):** membatasi hirarki (tanpa 500/600/700 untuk display). Alternatif: Big Shoulders Display (variable).
5. **Konten > viewport:** membatasi item di scene dapat menyembunyikan karya (7 proyek, 7 sertifikasi) → diatasi via "lihat semua"/flat view; trade-off: satu klik tambahan.
6. **Marquee & motion berlebih:** banyak animasi bertentangan dengan "kontrol pengguna" (Golden Rule 7) → pause + reduced-motion wajib.
7. **Snap assist:** berpotensi terasa seperti scroll hijack; dibatasi hanya zona [0.42,0.58] dan hanya saat berhenti.
8. **Sound sintesis:** menambah kompleksitas (Web Audio) demi nilai yang tidak jelas untuk rekruter; default mati sudah benar, pertimbangkan untuk menunda.
9. **`text-text`/`border-border`:** penamaan utility kurang enak dibaca akibat nama token user; diterima demi kepatuhan.
10. **Aset potret:** tint/full-bleed membutuhkan foto resolusi tinggi; sumber saat ini URL eksternal (`ProfileTemplates.tsx:28`) — perlu aset lokal untuk performa.

---

*Dokumen ini adalah spesifikasi desain. Tidak ada berkas kode yang diubah.*
