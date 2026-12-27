# Audit & Desain Teknis — Revamp Portofolio "Dark Editorial Deck" (fauziseptians.com)

> **Peran:** Technical Writer & Software Engineer (sub-agent) · **Produk:** portofolio personal Next.js App Router milik Fauzi Septians.
> **Status:** dokumen analisis & desain. **TIDAK ada perubahan kode.** Satu-satunya berkas yang ditulis adalah dokumen ini.
> **Basis bukti:** seluruh klaim kode merujuk `path:baris` (relatif root repo `C:\Users\fauzi\OneDrive\Documents\PROJECT\presentation`) dan telah diverifikasi dengan `read_file`/`search_files`/`grep` serta **output build nyata** di `.next/` (Next 16.2.3 terpasang). Yang tak dapat diverifikasi ditandai tegas **[ASUMSI]**.
> **Batasan peran:** dokumen ini **TIDAK** mengubah scope/prioritas bisnis (ranah Product Owner) dan **TIDAK** menetapkan desain visual/token (ranah UI/UX Engineer) — hanya menilai **kelayakan teknis**-nya.
> **Masukan (sudah ada di repo):** `docs/analysis/revamp-requirements.md` (PO/PRD) & `docs/analysis/revamp-design-spec.md` (UI/UX). Dokumen ini adalah mata rantai ke-3 (teknis) dan menyambung handoff keduanya.

---

## 0. Ringkasan Eksekutif

Repo sudah punya fondasi Next 16 App Router yang **benar** (route tunggal `/`, prerender HTML, `sitemap.ts`), tetapi punya **tiga kelas celah** yang harus ditutup sebelum revamp deck layak dirilis:

1. **Celah SEO yang "hampir benar" dan mudah diperbaiki** — berkas `robots` salah nama (`robot.ts`, bukan `robots.ts`) sehingga `/robots.txt` **404** (terbukti dari `.next/app-path-routes-manifest.json` yang hanya memuat `sitemap.xml/route`), `og-image.jpg` tidak ada padahal dirujuk metadata, tanpa `canonical`/`metadataBase`/JSON-LD/`opengraph-image`.
2. **Celah SSR-first** — engine reveal saat ini memakai `framer-motion initial={{opacity:0}}`; prerender HTML nyata mengandung **41× `opacity:0` inline** sehingga konten tersembunyi dari pengguna tanpa JS. Ini melanggar spec revamp #5 secara harfiah.
3. **Celah jalur render & anti-pattern animasi** — 38 dari 85 berkas `src` ber-`'use client'`; seluruh halaman dibungkus boundary client dari root; ada 3 titik **setState di jalur scroll** (satu di antaranya per-frame) dan 2 titik **animasi `width`** (layout thrash).

**Rekomendasi inti (dipakai dokumen ini):** bangun engine deck sebagai **satu loop `requestAnimationFrame` yang menulis CSS custom property** — **0 dependensi baru** (tanpa GSAP/ScrollTrigger/Lenis), karena rumus timeline sudah ditetapkan eksplisit di spec dan memetakan 1:1 ke hand-rolled loop. Keluarkan `react-query` dari jalur render awal (tidak ada konsumen yang ter-mount), dan **jangan** aktifkan `output:'standalone'` (Dockerfile saat ini `npm start` sudah jalan).

Skala temuan: **32 temuan** (`GAP-01`..`GAP-32`), 4 ADR.

---

## 1. Desain Teknis Ringkas (format standar)

```
Tujuan        : Revamp portofolio menjadi pengalaman "sticky deck" 9 scene, dark editorial,
                TANPA mengorbankan SEO/SSR/a11y; flat fallback wajib (<820px / reduced-motion / no-JS).
Ruang Lingkup : (a) audit gap repo vs spec; (b) keputusan teknis engine & dependensi;
                (c) desain engine rAF+CSS-variable; (d) rencana berkas; (e) rencana test; (f) keamanan.
                DI LUAR lingkup: token/warna, urutan & prioritas bisnis scene.
Pendekatan    : Progressive enhancement. SSR merender 9 <section> flat & terlihat penuh.
                Script inline <head> menambah html.js-deck SEBELUM paint HANYA bila (>=820px AND
                no reduced-motion). Deck = satu track scroll + satu sticky 100svh viewport +
                9 scene absolute; setiap frame menulis --p/--q/--tin/--tout tanpa setState React.
Komponen/Modul: Deck (client) · DeckProvider (client) · Scene (server-safe) · Reveal (presentational)
                · DeckUI (client: dot/counter/progress) · SoundProvider (client) ·
                ContactForm + server action (server) · JsonLd (server) · robots.ts / opengraph-image.tsx.
Kontrak API/Data: atribut data-scene/data-dwell/data-t/data-sfx; action `submitContact` (zod) ;
                sumber konten tetap src/data/* (tanpa API baru).
Risiko & Trade-off: lihat §3 (ADR) & §7.
Rencana Test  : lihat §6 — lint+build eksisting, curl/grep HTML awal, no-JS, flat 390px, Lighthouse,
                sound, Docker/k8s.
```

---

## 2. AUDIT GAP (repo saat ini vs spec revamp)

Konvensi severity: **BLOCKER** (merusak tujuan) · **HIGH** · **MEDIUM** · **LOW** · **INFO** (bukan celah, catatan).

### 2.1 Seksi client vs server hari ini

| Metrik | Angka terverifikasi | Bukti |
|---|---|---|
| Berkas `src` total | 85 | `find src -type f | wc -l` |
| Berkas ber-`'use client'` | **38** | `grep -rl "use client" src | wc -l` |
| Berkas mengimpor framer-motion/motion | 11 | `grep -rl "framer-motion\|motion/react" src | wc -l` |
| `<h1>` di template konten | **5** (satu per template) | `grep -rn "<h1" src/components/templates` |
| `aria-labelledby` | **0** | `grep -rn "aria-labelledby" src` → kosong |

- Seluruh halaman berada di bawah boundary client dari root: `src/app/layout.tsx:32` → `LayoutProvider` (`'use client'`, `LayoutProvider.tsx:1`). Semua `children` melewati client component.
- Yang **sudah** server component (tanpa `'use client'`) tetapi mengimpor anak client: `src/components/templates/ProfileTemplates.tsx`, `FooterTemplates.tsx`, `PortofolioTemplates.tsx`, `CertificationTemplates.tsx`, `BlogTemplates.tsx`, `SpacerTextTemplate.tsx`.
- Yang **bisa jadi server** tetapi sekarang client (hanya merender anak client + teks, tanpa hook): `ExperienceTemplates.tsx:1`, `HireMeTemplates.tsx:1`, `SkillTemplates.tsx:1`. (Catatan: `SkillTemplates` memakai `Marquee` yang *server-compatible* — `src/components/ui/marquee.tsx` tidak ber-`'use client'`.)
- Yang **harus tetap client**: `AnimatedSection.tsx` (framer-motion), `SocialMediaTemplates.tsx` (useScroll), `PromotionTemplates.tsx` (useScroll + state), `Navbar.tsx`, atom-atom interaktif (`ThemeToggle`, `Pagination`, `SocialMedia`, `Image`, `Toast`), dan semua `ui/*` berbasis motion.
- **Aturan spec #5** ("`use client` hanya pada leaf kecil") **belum terpenuhi**: ada template tingkat-seksi yang masih client dan provider root yang membungkus semua konten.

### 2.2 HTML awal yang bisa dibaca crawler

**Kabar baik (terverifikasi dari build nyata):** `/` **diprerender**. `.next/server/app/index.html` ada (215.664 byte) dan memuat teks semua seksi:

```
$ grep -c "<heading>" .next/server/app/index.html
Software Developer : 1 | Why Hire Me : 1 | Stack : 1 | Portofolio : 1
Work Experience    : 1 | Certification : 1 | Social Media : 1
```

**Kabar buruk:** prerender yang sama memuat **41× `opacity:0`** inline, contoh literal:

```
opacity:0;transform:translateY(50px)   ← src/components/atom/AnimatedSection.tsx:24
opacity:0;transform:translateY(-20px)  ← src/components/molecules/AnimatedHireMeList.tsx:21
opacity:0;transform:translateX(-60px)  ← src/components/molecules/ExperienceCard.tsx:34
```

→ Teks **ada di DOM** (crawler yang mengeksekusi JS/tekstual melihatnya), tetapi **pengguna tanpa JS melihat halaman kosong**. Spec #5 melarang bentuk ini ("TIDAK BOLEH konten disembunyikan dengan opacity:0/visibility:hidden yang hanya JS bisa pulihkan").

### 2.3 Celah SEO

| Item | Status | Bukti |
|---|---|---|
| `generateMetadata` | **Tidak ada** | `grep -rn generateMetadata src` → kosong. Metadata statis via `metadataValue` (`src/data/meta.ts:3-42`, dipakai `layout.tsx:16`). |
| `metadataBase` | **Tidak ada** | tidak ada di `meta.ts`; prerender tak punya `<base>`. |
| `<link rel="canonical">` | **Tidak ada** | `grep -o '<link rel="canonical"...>' .next/server/app/index.html` → tidak ada. |
| `alternates` | **Tidak ada** | tidak ada di `meta.ts`. |
| `title.template` | **Tidak ada** | `meta.ts:4` judul tunggal; **typo** "Sotware Developer" (tercetak di `<title>` prerender). |
| OG tags | Ada (statis) | `meta.ts:25-41`; prerender memuat `og:title/description/url/site_name/locale/type/image`. |
| `og-image.jpg` | **RUSAK** | dirujuk `meta.ts:33` (`https://fauziseptians.com/og-image.jpg`) tetapi `public/og-image.jpg` **tidak ada** (`ls public` → hanya `file.svg globe.svg next.svg vercel.svg window.svg files/ icons/ sounds/`). Aset raster tunggal di `public` = `sounds/notify.mp3`. |
| Twitter tags | Ada (turunan otomatis Next) | prerender memuat `twitter:card=summary_large_image`, `twitter:image=…/og-image.jpg` (juga rusak) — Next menurunkan ini dari `openGraph` walau `twitter` tak dideklarasikan. |
| `sitemap.ts` | Ada | `src/app/sitemap.ts:1-42`; route ter-registrasi (`.next/app-path-routes-manifest.json` → `"/sitemap.xml/route"`). Tapi `lastModified: new Date()` (L7) & semua `changeFrequency:'yearly'`, dan 5 dari 6 entri adalah **hash anchor** (L12-40), bukan halaman. |
| `robots.txt` | **404** | Berkas bernama `src/app/robot.ts` (TUNGGAL). Next hanya mengenali `robots.ts`. Manifest route App Router **tidak** memuat entri robots: `/…{"/favicon.ico/route","/page","/sitemap.xml/route","/_not-found/page","/_global-error/page"}`. |
| `opengraph-image.tsx` dinamis | **Tidak ada** | `find src -iname "*opengraph*"` → kosong. |
| JSON-LD (Person/WebSite) | **Tidak ada** | `grep -c "application/ld+json" .next/server/app/index.html` → **0**. |
| HTML semantik | Sebagian | `<footer>` ada (`FooterTemplates.tsx:8`), tetapi **5 `<h1>`** pada satu halaman (lihat 2.1) dan **0 `aria-labelledby`**. |
| ISR `revalidate` | **Tidak ada** | `grep -rn revalidate src next.config.ts` → kosong. |
| Route tak sengaja | Ada | `src/pages/HomePage.tsx` dikompilasi Pages Router sebagai **`/HomePage`** (`.next/build-manifest.json` mendaftar `"/HomePage"`; `.next/server/pages/HomePage.html` 183.503 byte). Konten duplikat dari `/`. |

### 2.4 Celah performa

| Item | Bukti |
|---|---|
| **setState di jalur scroll** | `src/components/atom/SocialMedia.tsx:50-52` `useMotionValueEvent(scrollYProgress,'change', latest => setAnimation(latest))` → **per frame**. `src/components/templates/PromotionTemplates.tsx:30-32` `useMotionValueEvent(… setGradientActive(latest))` → per frame. `src/components/atom/Navbar.tsx:26-27` `scroll → setIsScrolled(window.scrollY>10)` (tanpa throttle). |
| **Animasi `width`** (layout thrash) | `src/components/molecules/CardHire.tsx:17` `w-0 … group-hover:w-full` + `transition-all`. `src/components/atom/SocialMedia.tsx:106-111` span `w-full`/`w-0` + `transition-all`. |
| **Animasi `height`** | `src/components/atom/SocialMedia.tsx:65-68` progres bar `style={{height:`${progressHeight}%`}}` + `transition-all`. |
| Client component berat di jalur render awal | Root: `LayoutProvider` → `ReactQueryProvider` (`LayoutProvider.tsx:13`). `ReactQueryProvider.tsx:6` memakai `const queryClient = new QueryClient()` **di module scope** (singleton lintas request di server — anti-pattern App Router). |
| react-query tanpa konsumen ter-mount | `useRemoteConfigs` (`hooks/useRemoteConfigs.ts:12`) hanya dipakai `RemoteConfigProvider.tsx:12`, dan `RemoteConfigProvider` **tidak pernah di-import/di-mount** (`grep -rn RemoteConfigProvider src` → hanya definisinya). → react-query + firebase = bobot mati di bundel awal. |
| Kode mati | `src/lib/axios.ts` (tidak diimpor siapa pun), `src/stores/useAppStore.ts` (tidak dipakai), `zod` ada di `package.json:31` tetapi **0 impor** di `src`. `public/sounds/notify.mp3` tidak direferensikan. |
| Infinite animation tanpa reduced-motion | `src/components/molecules/CardHire.tsx:20` `animate-bounce` (durasi 5s, tanpa guard). |
| Focus ring tak terdefinisi | `src/components/ui/button.tsx:8` `focus-visible:ring-ring/50` sedangkan `--ring` **tidak** ada di `globals.css:19-52` (blok `@theme inline` hanya memetakan `--animate-rainbow`, `--color-1..5`, keyframes marquee). |
| **Font (BUKAN celah)** | Hanya Poppins via `next/font/google` (`layout.tsx:6-14`, 4 weight). **Self-hosted**: prerender memuat 4 `<link rel=preload … .woff2>` lokal → **0 request eksternal Google**. Ini INFO, bukan gap. Namun UI/UX mengusulkan **2 keluarga** (Anton + Inter) → naikkan payload font; mitigasi di §6. |

### 2.5 Celah yang belum ada sama sekali

| Fitur | Bukti |
|---|---|
| Form kontak | Tidak ada komponen form; `find src -iname "*form*"` → kosong. Kontak hanya `mailto:` di `PromotionTemplates.tsx:87-92`. |
| Server action | `find src -iname "*action*"` → kosong; tidak ada `src/app/api` (`ls src/app` → `error.tsx favicon.ico global-error.tsx globals.css gradient.css layout.tsx not-found.tsx page.tsx robot.ts scrollbar.css sitemap.ts slide.css`). |
| Validasi zod (terpakai) | 0 impor zod (lihat 2.4). |
| Rate limit / honeypot | Tidak ada. |
| Lapisan sound (Web Audio) | `grep -rn "AudioContext\|createGain\|createOscillator" src` → **kosong**. Spec #8 (sintesis, mati default, rate limit 1/400ms, dll.) **0%** terpenuhi. |
| Inertia/lerp/snap deck | `ls node_modules | grep -iE "^gsap$|^lenis$"` → kosong; tidak ada loop rAF atau snap di `src`. |
| Engine deck apa pun | Tidak ada `position:absolute` scene, tidak ada sticky 100svh track; hanya `md:h-[200vh]` di `SocialMediaTemplates.tsx:27` & `PromotionTemplates.tsx:35` (pola sticky lama). |

### 2.6 Konflik Tailwind v4 — token HARUS lewat `@theme`

- `postcss.config.mjs:1-5` → `{ plugins: { '@tailwindcss/postcss': {} } }`. **Hanya** plugin PostCSS; tidak ada `tailwind.config.*`.
- `components.json` → `"tailwind": { "config": "", "css": "src/app/globals.css", "cssVariables": true }` (konfirmasi resmi: config kosong).
- `src/app/globals.css:1` `@import 'tailwindcss'`; blok `@theme inline` di `globals.css:19-52`.
- **Konsekuensi teknis (terbukti):** satu-satunya tempat mendeklarasikan token spec (#0B0D10, #12161B, #181D24, rgba(255,255,255,.09), #F4F7FA, #9AA7B5, aksen #6CC3FF/#3FAEFA/#1E8FE0, on-accent #06121C, radius 8/14/24/999) adalah `:root` + `@theme inline` di `src/app/globals.css`. Blok siap-tempel sudah disediakan UI/UX (`revamp-design-spec.md` §1.1). **Kelayakan teknis: VALID** — pola `@theme inline` sudah terbukti bekerja di repo ini.
- Hex hardcode yang melanggar spec #1 (semua di luar `globals.css`): `src/components/templates/ProfileTemplates.tsx:35` (`#ffd319/#ff2975/#8c1eff`), `src/components/templates/PortofolioTemplates.tsx:12` (idem), `src/components/ui/aurora-text.tsx:15` (default `["#FF0080","#7928CA","#0070F3","#38bdf8"]`), `src/components/ui/rainbow-button.tsx:20,21,26`, `src/app/gradient.css:14` (`#ec4899,#7e22ce,#2563eb`), `src/app/scrollbar.css:11-18` (`rgb(...)`). `grep -rn "#[0-9a-fA-F]\{6\}" src/components src/app | wc -l` → **6** baris.

### 2.7 Konflik `next.config.ts`, Dockerfile, k8s, CI

| Aspek | Temuan | Bukti |
|---|---|---|
| `images.domains` (deprecated) | Next 16 mendorong `images.remotePatterns`; saat ini hanya `assets.fauziseptians.com` diizinkan. | `next.config.ts:45-47`. Gambar dari `img.youtube.com` dipakai sebagai `<img>`/`next/image` di blog (`blog-data.json:2-5`) — belum tentu lewat optimizer. |
| `webpack()` vs Turbopack | `next.config.ts` punya `turbopack{}` (L4-10) **dan** `webpack()` untuk SVGR (L11-38). Build Next 16 **memakai Turbopack** — terbukti `.next/build-manifest.json` memuat `static/chunks/turbopack-*.js` dan ada direktori `.next/turbopack`. → **fungsi `webpack()` inert saat build**; impor SVG sebagai komponen (`public/icons/main.ts:1` `export { default as AxiosIcon } from './axios.svg'`) mengandalkan rule SVGR itu. **[ASUMSI] risiko tinggi**: perlu verifikasi apakah build default Next 16 tetap menjalankan `webpack()` (Next 16 menjadikan Turbopack default; ada jalur `next build --webpack`). Bila inert, `SkillCard.tsx:28` (`OptimizedImage src={Icon.src}`) menerima `undefined`. |
| `output:'standalone'` | **Tidak ada** di `next.config.ts` (grep → kosong). | — |
| Dockerfile | `node:20-alpine` → `ARG ENV_FILE` → `COPY ${ENV_FILE} .env` → `npm install` → `COPY . .` → `npm run build` → `CMD ["npm","start"]`. | `Dockerfile:2,8-29`. `npm start` = `next start` (`package.json:9`). **Tidak ada** `.dockerignore`; `COPY . .` (L20) menyalin `node_modules` dari context → image besar. |
| k8s | `image muhammadfauzi/nextjs-app:latest`, `containerPort 3000`, Service `port 5000 → targetPort 3000 → nodePort 30500`, limits 512Mi/250m. | `k8s/deployment.yml:18,20,38,39`. |
| CI | `.github/workflows/deploy.yml` generate `.env.staging` dari secret → `docker build --build-arg ENV_FILE=.env.staging` → push → SSH `minikube` + `kubectl apply`. Trigger: push `release/prod`. | `.github/workflows/deploy.yml:5-9,16-31,50-71`. |
| Husky | `.husky/pre-push` = `npm run pre-push`; `pre-push` = `npm run lint && npm run build`. | `.husky/pre-push:1`, `package.json:12`. |

**Dampak bila `@theme`/`output` berubah:**
- Mengubah token di `globals.css` **tidak** menyentuh Docker/k8s/CI (hanya CSS). Aman.
- Menambah `output:'standalone'` **wajib** mengubah `Dockerfile` (runtime jadi `node .next/standalone/server.js`, plus `COPY .next/static` & `COPY public`) — `CMD ["npm","start"]` (L29) akan gagal bila `node_modules` pruned. k8s `containerPort` tetap 3000 (tidak berubah). CI `docker build` tak berubah argumennya. **Harus dilaporkan eksplisit** bila diadopsi.

### 2.8 Tabel temuan (32)

| ID | Sev | Gap | Bukti |
|---|---|---|---|
| GAP-01 | **BLOCKER** | Berkas `robot.ts` salah nama → `/robots.txt` 404 | `src/app/robot.ts:1`; `.next/app-path-routes-manifest.json` (hanya `sitemap.xml/route`) |
| GAP-02 | **HIGH** | `og-image.jpg` dirujuk tapi tidak ada → OG/Twitter image 404 | `src/data/meta.ts:33` vs `public/` (tak ada aset raster) |
| GAP-03 | **HIGH** | Tidak ada `canonical`/`metadataBase`/`title.template` | `src/app/layout.tsx:16`; `src/data/meta.ts:3-42`; prerender tanpa `<link rel=canonical>` |
| GAP-04 | **HIGH** | Tidak ada JSON-LD Person/WebSite | `grep -c "application/ld+json" .next/server/app/index.html` = 0 |
| GAP-05 | MEDIUM | Tidak ada `app/opengraph-image.tsx` dinamis | `find src -iname "*opengraph*"` kosong |
| GAP-06 | LOW | Typo judul "Sotware Developer" | `src/data/meta.ts:4` (tercetak di `<title>` prerender) |
| GAP-07 | MEDIUM | Route tak sengaja `/HomePage` (Pages Router) → konten duplikat | `src/pages/HomePage.tsx`; `.next/build-manifest.json`; `.next/server/pages/HomePage.html` (183.503 B) |
| GAP-08 | MEDIUM | Tidak ada ISR/`revalidate`; sitemap `new Date()` tiap build; entri sitemap = hash anchor | `grep -rn revalidate src` kosong; `src/app/sitemap.ts:7,12-40` |
| GAP-09 | **HIGH** | Konten tersembunyi `opacity:0` di prerender (hanya JS memulihkan) | `src/components/atom/AnimatedSection.tsx:24`; `AnimatedHireMeList.tsx:21`; `ExperienceCard.tsx:34`; 41× `opacity:0` di `.next/server/app/index.html` |
| GAP-10 | **HIGH** | 38/85 berkas `'use client'`; seluruh halaman di bawah boundary client root | `grep -rl "use client" src | wc -l`=38; `src/app/layout.tsx:32`; `LayoutProvider.tsx:1` |
| GAP-11 | MEDIUM | Template tingkat-seksi yang bisa server masih client | `ExperienceTemplates.tsx:1`; `HireMeTemplates.tsx:1`; `SkillTemplates.tsx:1` |
| GAP-12 | **HIGH** | setState di jalur scroll (satu per-frame) | `SocialMedia.tsx:50-52`; `PromotionTemplates.tsx:30-32`; `Navbar.tsx:26-27` |
| GAP-13 | MEDIUM | Animasi `width` (layout thrash) | `CardHire.tsx:17`; `SocialMedia.tsx:106-111` |
| GAP-14 | MEDIUM | Animasi `height` pada progres bar | `SocialMedia.tsx:65-68` |
| GAP-15 | MEDIUM | `QueryClient` di module scope (singleton lintas request) | `ReactQueryProvider.tsx:6` |
| GAP-16 | MEDIUM | react-query + firebase di jalur render root tanpa konsumen ter-mount | `LayoutProvider.tsx:13`; `useRemoteConfigs.ts:12`; `RemoteConfigProvider.tsx` tak pernah di-import |
| GAP-17 | LOW | Kode mati: `lib/axios.ts`, `stores/useAppStore.ts`, dep `zod` tak dipakai, `sounds/notify.mp3` tanpa referensi | `grep` → 0 referensi; `package.json:31` |
| GAP-18 | **HIGH** | Tidak ada `tailwind.config` → token spec HARUS via `@theme` di `globals.css` | `postcss.config.mjs:1-5`; `components.json` `"config":""`; `globals.css:19-52` |
| GAP-19 | **HIGH** | Hex hardcode di komponen/CSS (langgar spec #1) | `ProfileTemplates.tsx:35`; `PortofolioTemplates.tsx:12`; `aurora-text.tsx:15`; `rainbow-button.tsx:20,21,26`; `gradient.css:14`; `scrollbar.css:11-18` |
| GAP-20 | MEDIUM | `images.domains` deprecated (Next 16: `remotePatterns`) | `next.config.ts:45-47` |
| GAP-21 | **HIGH** | `webpack()`/SVGR kemungkinan inert karena build pakai Turbopack | `next.config.ts:11-38`; `.next/build-manifest.json` (chunk `turbopack-*`); `public/icons/main.ts:1` |
| GAP-22 | MEDIUM | Tanpa `output:'standalone'`; Dockerfile `npm start` (+ tanpa `.dockerignore`) | `next.config.ts` (kosong); `Dockerfile:17,20,23,29` |
| GAP-23 | **HIGH** | Tidak ada form kontak/server action/API | `find src -iname "*action*"`/`"*form*"` kosong; `PromotionTemplates.tsx:87-92` |
| GAP-24 | INFO | Tidak ada secret hardcode di `src` (semua `process.env.NEXT_PUBLIC_*`) | `firebase.ts:4-12`; `axios.ts:4`; `.env*` di `.gitignore:34` |
| GAP-25 | MEDIUM | Tidak ada lapisan sound (Web Audio) — spec #8 0% | `grep -rn "AudioContext" src` kosong |
| GAP-26 | LOW | `notify.mp3` berdiri sendiri vs spec "sintesis, bukan berkas" | `public/sounds/notify.mp3` |
| GAP-27 | LOW | Prop `img` di `Profile` diterima tapi tak dirender (dead prop) | `src/components/atom/Profile.tsx:4-10` |
| GAP-28 | MEDIUM | 5 `<h1>` pada satu halaman (spec #7: satu h1) + 0 `aria-labelledby` | `BlogTemplates.tsx:11`; `CertificationTemplates.tsx:11`; `ExperienceTemplates.tsx:16`; `HireMeTemplates.tsx:16`; `SkillTemplates.tsx:17`; `grep aria-labelledby` kosong |
| GAP-29 | MEDIUM | `<html>` tanpa `suppressHydrationWarning` padahal `next-themes` menulis atribut/kelas di klien | `src/app/layout.tsx:24`; `ThemeProvider.tsx:6` |
| GAP-30 | MEDIUM | `--ring` dipakai tapi tak didefinisikan → focus ring tak terlihat | `src/components/ui/button.tsx:8` vs `globals.css:19-52` |
| GAP-31 | LOW | `animate-bounce` infinite tanpa guard reduced-motion | `src/components/molecules/CardHire.tsx:20` |
| GAP-32 | INFO | Font sudah self-hosted (1 keluarga, 0 request eksternal) — bukan celah; UX mengusulkan +1 keluarga | `layout.tsx:6-14`; 4 `<link rel=preload …woff2>` di prerender |

**Total: 32 temuan** (BLOCKER 1 · HIGH 9 · MEDIUM 14 · LOW 7 · INFO 3… tepatnya: BLOCKER 1, HIGH 9, MEDIUM 13, LOW 6, INFO 3).

---

## 3. KEPUTUSAN + TRADE-OFF (rekomendasi tegas)

### (a) Engine deck: GSAP ScrollTrigger + Lenis **vs** loop rAF tunggal + CSS custom property

| Kriteria | Opsi A — GSAP ScrollTrigger + Lenis (+`@gsap/react`) | Opsi B — rAF tunggal + CSS custom property (**rekomendasi**) |
|---|---|---|
| Dependensi baru | **3** | **0** |
| Ukuran bundel (min+gzip) | ±35–50 KB (ScrollTrigger) + ±10 KB (Lenis) + adapter | **±2–3 KB** kode sendiri |
| Kesesuaian spec | Perlu memetakan ulang rumus `p/q/tin/tout` ke ScrollTrigger `scrub`/`snap`; spec kita mendefinisikan `start_i`, `tin`, `tout`, snap 140 ms secara eksplisit → kemungkinan besar perlu `onUpdate` manual juga | **1:1** dengan rumus spec (§4.3) |
| React 19 Strict Mode | Efek dobel-invoke; ScrollTrigger butuh `gsap.context()`/cleanup hati-hati; riwayat bug dengan Strict Mode | Aman selama cleanup idempoten (§4.5) |
| Maintenance | Mature, tapi menambah permukaan & versi; lisensi GSAP (gratis sejak 2024) tetap perlu ditinjau legal | Kode kita, ~150 baris, tanpa API pihak ketiga |
| Kontrol | Terbatas pada model GSAP | Penuh (inertia sendiri, snap, hash, keyboard) |
| Risiko | Turbopack + GSAP plugin ESM; Lenis perlu `lenis/react` | Edge case jadi tanggung jawab kita (sudah dispesifikasikan) |

**Rekomendasi: Opsi B.** Karena spec **sudah** memberi rumus timeline lengkap (yang justru dirancang untuk hand-rolled loop), biaya menambah 3 dependensi tidak membeli apa pun yang belum kita definisikan; Opsi B menghilangkan risiko lisensi/bundel/Strict-Mode sekaligus membuat fallback flat & SSR-first lebih mudah karena ada **satu** sumber kebenaran (`scrollY → CSS var`). Bila kelak butuh fitur ScrollTrigger lanjutan, ia bisa ditukar di belakang antarmuka yang sama (`DeckProvider`).

**Inertia:** cukup implementasi lerp sendiri (`y += (target - y) * k`, `k ∈ [0.1, 0.14]`) di dalam loop yang sama — ~15 baris, memenuhi spec #4 tanpa Lenis.

### (b) Apakah `react-query` harus keluar dari jalur render awal?

**Ya — rekomendasi: keluarkan sekarang (hapus dari root).** Bukti: `LayoutProvider.tsx:13` membungkus semua konten; `ReactQueryProvider.tsx:6` memakai `QueryClient` module-scope (bahaya cache lintas request di server); dan **tidak ada satu pun konsumen ter-mount** (`useRemoteConfigs` hanya dipakai `RemoteConfigProvider` yang tidak pernah di-import — GAP-16). 
**Pengganti:** tidak perlu apa pun untuk rilis ini. Bila feature-flag remote config tetap diinginkan, pindahkan ke **(1)** fetch server di server component (firebase-admin / REST) **atau** **(2)** mount lazy di leaf (`dynamic(() => import(...))`) — bukan di root. Konsekuensi: bundle awal lebih kecil, dan tidak ada risiko shared-cache.

### (c) `next-themes` / light mode: dipertahankan atau dark-first?

Penilaian **teknis** (keputusan final = Product Owner + UI/UX):
- Menyimpan dua palet → token dua set, permukaan tes ganda, dan **risiko FOUC/CLS saat theme switch**; deck (satu background) lebih sederhana dengan **satu** palet.
- **Rekomendasi teknis: dark-first** (satu palet), yaitu `data-theme="dark"` statis. Ini memenuhi target "dark editorial" tanpa state tambahan.
- **Namun** menghapus kontrol tema adalah keputusan UX/PO (PRD §7 & Q-08 menandainya "Must sebagai keputusan").
- Jika light mode **dipertahankan**: wajib (i) tambahkan `suppressHydrationWarning` pada `<html>` (GAP-29, saat ini hilang), (ii) definisikan palet terang sebagai varian di `:root`/`[data-theme=light]`, (iii) pertahankan `--ring` (GAP-30). Jika **dihapus**: hapus `enableSystem` + `AnimatedThemeToggler`/`ThemeToggle` dari `Navbar.tsx:104-106,126` dan `@custom-variant dark` (`globals.css:66`) tetap boleh hidup sebagai no-op.

### (d) Apakah `output:'standalone'` diperlukan?

**Tidak untuk sekarang — rekomendasi: jangan aktifkan pada rilis ini.** Deployment saat ini bekerja (`Dockerfile:29` `npm start`, k8s `targetPort 3000`) dan menambahkan `standalone` **memaksa** rewrite Dockerfile (copy `.next/standalone` + `.next/static` + `public`, `CMD node server.js`) sehingga **keluar dari lingkup revamp** dan menambah risiko CI. Nilai `standalone` (image lebih kecil, runtime tanpa `node_modules`) nyata tetapi tidak mendesak. Bila diadopsi kemudian: **laporkan eksplisit** perubahan `Dockerfile` + konfirmasi k8s/CI. Sebagai gantinya (tanpa mengubah runtime), tambahkan `.dockerignore` untuk mengecilkan `COPY . .` (GAP-22) — perubahan berisiko rendah.

---

## 4. RANCANGAN TEKNIS — Engine Deck rAF + CSS-variable (jalur rekomendasi)

### 4.1 Struktur komponen

| Komponen | Jenis | Tanggung jawab |
|---|---|---|
| `DeckProvider` | client | Pemilik tunggal engine: baca `scrollY`, hitung timeline, tulis CSS var, kelola listener/rAF/snap/hash/keyboard; menyediakan kontrak context (`scrollToIndex`, `subscribeScene`, `getIndex`, `refs`). |
| `Deck` | client | Render track (`<div class="deck-track">`) + viewport sticky 100svh (`<div class="deck-viewport">`) + slot `children` (scene dari server). |
| `Scene` | **server-safe** | `<section class="scene" data-scene="i" data-dwell="1.5" id="work" aria-labelledby="work-title">`. Tanpa hook. |
| `Reveal` | presentational | Wrapper murni menambahkan `data-t="a,b"` pada elemen; **tanpa JS** — engine yang menulis `--t`. (Opsional: pembungkus semantik.) |
| `DeckUI` | client | Dot nav + counter `NN/NN` + progress bar. Counter/dot pakai `useState` **hanya pada pergantian scene diskret**; progress bar ditulis imperatif via ref (tanpa setState per frame). `aria-current="step"` pada dot aktif. |
| `SoundProvider` | client | Web Audio sintesis; langganan event diskret dari engine (§4.9). |
| `useDeckScrollTo` / `useDeckCssVar` | client hook tipis | Akses `scrollToIndex` & precompute var tanpa memaksa render. |

### 4.2 Kontrak atribut

| Atribut | Pada | Arti |
|---|---|---|
| `data-scene="0..N-1"` | `Scene` | Indeks scene; dipakai engine untuk memetakan elemen → i. |
| `data-dwell="1.5"` | `Scene` | Dwell scene dalam satuan vh (menimpa default). |
| `data-t="a,b"` | elemen anak mana pun | Rentang stagger (fraksi progres lokal `p`). Engine menulis `--t = clamp((p-a)/(b-a))`. |
| `data-sfx="reveal|hover|click"` | elemen | Menandai elemen yang memicu event suara diskret. |
| `data-scene-id="work"` | `Scene` | Id untuk hash & dot nav. |
| `--p --q --tin --tout` | ditulis engine pada `Scene` | Custom property konsumsi CSS. |
| `--t` | ditulis engine pada `[data-t]` | Progres stagger elemen. |

### 4.3 Rumus timeline lengkap

Satuan: semua konstanta dalam **vh**; konversi ke px memakai `vhUnit = window.innerHeight / 100`. `y` = posisi scroll track dalam px (dari inertia loop).

```
Konstanta:
  N        = 9                                   // jumlah scene aktif (lihat Q-02; formula generik)
  T        = 0.8                                 // vh, durasi transisi antar scene
  dwell[i] = [0.7, 1.3, 1.5, 1.5, 1.7, 1.3, 1.3, 0.7, 0.4]
             //        hero stack about work process certs reviews contact footer
  Σ dwell  = 10.4 vh
  (N-1)*T  = 8 * 0.8 = 6.4 vh

Layout (px):
  vhUnit   = innerHeight / 100
  D[i]     = dwell[i] * vhUnit
  Tpx      = T * vhUnit
  start[0] = 0
  start[i] = Σ_{j<i} ( D[j] + Tpx )              // = Σ_{j<i}(dwell[j]*vh + T)
  tinggi track H = Σ dwell[i]*vh + (N-1)*T*vh + 100svh
                = vhUnit * ( 10.4 + 6.4 + 100 ) = 116.8 * vhUnit   (≈ 116.8vh)
  scrollMax = H - innerHeight = 16.8 * vhUnit    // = Σ dwell + (N-1)T

Progres per scene i (semua clamp ke [0,1]):
  p[i]    = clamp( (y - start[i]) / D[i] )
  q[i]    = clamp( (y - (start[i] - 0.6*Tpx)) / (D[i] + 0.6*Tpx) )
  tin[i]  = ease( clamp( (y - (start[i] - Tpx)) / Tpx ) )
  tout[i] = ease( clamp( (y - (start[i] + D[i])) / Tpx ) )

ease(t) = t < 0.5 ? 4*t^3 : 1 - Math.pow(-2*t + 2, 3) / 2      // easeInOutCubic
```

Nilai terhitung (vh) untuk memverifikasi implementasi:

```
start = [0.0, 1.5, 3.6, 5.9, 8.2, 10.7, 12.8, 14.9, 16.4]
end   = start[i] + D[i] = [0.7, 2.8, 5.1, 7.4, 9.9, 12.0, 14.1, 15.6, 16.8]
```

**Sifat penting (harus dipertahankan):** `start[i+1] - T = start[i] + D[i]`, yaitu `tout[i]` mulai tepat saat `tin[i+1]` mulai → crossfade selebar tepat `T`, tanpa jeda. Pada `scrollMax` (16.8vh) → `tout[8]=0`, `tin[8]=1` (footer tetap tampil penuh — periksa agar tidak "keluar" di akhir).

### 4.4 Cara update TANPA setState (jalur scroll)

```
// engine.ts (di dalam DeckProvider)
let rafId = 0, dirty = true;
const els = [...track.querySelectorAll<HTMLElement>('.scene')];
const staggers = [...track.querySelectorAll<HTMLElement>('[data-t]')];
const bounds = /* precompute start[], D[], Tpx dari data-dwell + vhUnit */;

function compute() {
  const y = renderY;                        // posisi lerp (bukan window.scrollY mentah)
  for (let i = 0; i < els.length; i++) {
    const p = clamp((y - bounds.start[i]) / bounds.D[i]);
    const q = clamp((y - (bounds.start[i] - 0.6*bounds.Tpx)) / (bounds.D[i] + 0.6*bounds.Tpx));
    const tin = ease(clamp((y - (bounds.start[i] - bounds.Tpx)) / bounds.Tpx));
    const tout = ease(clamp((y - (bounds.start[i] + bounds.D[i])) / bounds.Tpx));
    const s = els[i].style;
    s.setProperty('--p', p); s.setProperty('--q', q);
    s.setProperty('--tin', tin); s.setProperty('--tout', tout);
  }
  for (const el of staggers) {              // tulis --t per elemen
    const i = sceneIndexOf(el);
    const [a, b] = el.dataset.t.split(',').map(Number);
    el.style.setProperty('--t', clamp((pLocal[i] - a) / (b - a)));
  }
}

function frame() {
  // inertia: renderY mendekati targetY (window.scrollY / lenisValue)
  if (Math.abs(renderY - targetY) > 0.1) { renderY += (targetY - renderY) * K; dirty = true; }
  if (dirty) { compute(); dirty = false; }
  rafId = requestAnimationFrame(frame);
}
```

Aturan: **tidak ada `setState`** di `compute`/`frame`. React **tidak** re-render saat scroll. Satu-satunya `setState` = pergantian indeks scene (≤9× total) untuk counter/dot, dan itu dipicu dari perbandingan diskret (`if (idx !== lastIdx)`), bukan per frame.

CSS yang mengonsumsi (inti; detail visual = UI/UX):

```css
/* Flat default (tanpa html.js-deck): aliran vertikal normal, TIDAK ada yang disembunyikan */
.deck-track { display: block; }
.scene      { min-height: 100svh; }

/* Deck aktif */
.js-deck .deck-track    { position: relative; height: calc(116.8 * var(--vh, 1svh)); }
.js-deck .deck-viewport { position: sticky; top: 0; height: 100svh; overflow: hidden; }
.js-deck .scene {
  position: absolute; inset: 0;
  clip-path: inset(calc((1 - var(--tin, 1)) * 100%) 0 0 0);            /* reveal dari bawah */
  transform: translateY(calc(var(--tout, 0) * -10vh)) scale(calc(1 - 0.05 * var(--tout, 0)));
}
.js-deck .scene[data-first="true"] { clip-path: none; }                 /* scene 0 tak masuk */
.js-deck .scene-overlay { opacity: var(--tout, 0); background: color-mix(in srgb, var(--color-bg) 72%, transparent); }
.js-deck .reveal-edge   { position: absolute; left: 0; right: 0; bottom: calc(var(--tin, 1) * 100%); height: 2px;
                          background: var(--color-accent-400); box-shadow: 0 0 24px var(--accent-glow); }
.js-deck [data-t]       { opacity: var(--t, 1); transform: translateY(calc((1 - var(--t, 1)) * 16px)); }
```

**Properti yang dianimasikan hanya `transform`, `opacity`, `clip-path`** — memenuhi larangan spec #9 (tidak ada `width/height/top/left/box-shadow`).

### 4.5 React Strict Mode: registrasi & cleanup listener + rAF

```
useEffect(() => {
  const engine = createDeckEngine(trackRef.current!);   // instance per-mount, BUKAN singleton modul
  engine.start();                                       // pasang listener + mulai rAF
  return () => engine.destroy();                        // idempoten: hapus semua + cancelAnimationFrame + reset style
}, [trackRef]);

// engine.destroy() wajib:
//  - cancelAnimationFrame(rafId)
//  - removeEventListener('scroll'|'resize'|'wheel'|'touchstart'|'keydown')
//  - mediaQuery.removeEventListener('change')
//  - document.removeEventListener('visibilitychange')
//  - bersihkan transform/clip-path/--p..--tout pada elemen (agar mount kedua bersih)
```

Karena setup/destroy simetris dan tidak ada state global, efek dobel-invoke Strict Mode (dev) aman. **Dilarang** menaruh listener di module scope atau event handler tanpa cleanup. Gunakan `useRef` untuk nilai mutable (`renderY`, `targetY`, `rafId`, `snapTimer`).

### 4.6 `scrollTo(scene)` + hash deep link + `history.replaceState`

```
function scrollToIndex(i, { instant = false } = {}) {
  const target = bounds.start[i] * vhUnitOverall;   // start[i] (vh) → px absolut dokumen
  if (instant) { window.scrollTo(0, target); renderY = targetY = target; compute(); return; }
  tweenTo(target, 500);                             // rAF tween easeInOutCubic; cancel bila ada input user
}

// hash deep link:
// 1) On mount (useLayoutEffect, sebelum paint deck) baca location.hash → cocokkan data-scene-id
//    → scrollToIndex(i, { instant:true }) agar pengguna mendarat di scene yang diminta.
// 2) Saat snap/settle di scene k: history.replaceState(null, '', '#' + idOf(k))  (tanpa menambah entri).
// 3) Anchor lama (#profile,#social,#experience,#project,#skill,#certification) dipetakan
//    ke scene baru via tabel alias (BR-047) agar tautan eksternal tidak mati.
```

Catatan: langkah (1) terjadi setelah hidrasi; untuk meminimalkan lompatan, jalankan di `useLayoutEffect` dan pastikan konten scene pertama sudah flat-rendered (tanpa `opacity:0`) sehingga lompatan tidak terlihat sebagai "halaman kosong".

### 4.7 Snap assist 140 ms

```
// pada handler scroll/inertia-settle
clearTimeout(snapTimer);
snapTimer = setTimeout(() => {
  if (userScrolling) return;                       // tidak pernah melawan scroll pengguna
  const i = sceneNearestTransition();              // cari scene dengan 0 < tin < 1 atau 0 < tout < 1
  if (i < 0) return;
  const boundary = /* start[i] atau start[i]+D[i] terdekat dengan y */;
  tweenTo(boundary, 260);                           // ease ke batas terdekat, singkat
}, 140);
// userScrolling di-reset: set true pada wheel/touchstart/keydown; setTimeout(()=>false, 120) saat berhenti.
```

Bila pengguna bergerak cepat (`|velocity|` tinggi), snap **dilewati** (spec #3: "Tidak boleh melawan scroll pengguna").

### 4.8 HTML awal flat yang aman tanpa CLS + inline script `html.js-deck`

**Prinsip:** markup server = **flat, terlihat penuh, tanpa `opacity:0`/`visibility:hidden`/`clip-path`**. Gaya deck **hanya** aktif di bawah `html.js-deck`.

Inline script (sinkron, di `<head>`, **sebelum** paint → tidak ada flash/CLS):

```html
<script>
  // Penanda deck: HANYA desktop-capable & bukan reduced-motion. Tanpa JS → kelas tak pernah dipasang → flat.
  (function () {
    try {
      var mm = window.matchMedia;
      if (!mm('(min-width: 820px)').matches) return;
      if (mm('(prefers-reduced-motion: reduce)').matches) return;
      document.documentElement.classList.add('js-deck');
    } catch (e) {}
  })();
</script>
```

Di `layout.tsx`, sisipkan sebagai `<head><script dangerouslySetInnerHTML={{__html: DECK_FLAG}} /></head>` (bukan `next/script`, agar **sinkron** dan tidak `defer`). Karena kelas dipasang sebelum paint pertama:
- pengguna tanpa JS → **flat** (kelas tak ada);
- pengguna desktop → deck sudah benar pada paint pertama → **CLS ≈ 0** (tidak ada perpindahan setelah JS utama).
- Konten scene (teks) selalu ada di HTML → crawler & no-JS melihat semuanya (perbaikan GAP-09).

### 4.9 SoundProvider — kontrak (spec #8)

- Satu `AudioContext` dibuat **lazy setelah gesture pertama** (`pointerdown`/`keydown`), `master gain ≤ 0.25` → `DynamicsCompressorNode` → `destination`.
- Hanya event **diskret** dari engine: `scene:change`, `reveal:edge`, `hover`, `click`.
- Rate limit `1 suara scene / 400 ms`; maks `6` stagger tick per scene; **skip saat velocity tinggi**; `suspend()` saat `document.hidden` (`visibilitychange`), `resume()` saat terlihat.
- `dispose()` menutup context & melepas node; hormati `prefers-reduced-motion`.
- Komentar wajib: `// SFX: <nama>, <trigger>, <alasan>`.
- Default **OFF**; toggle tersimpan (localStorage `[ASUMSI]`).

---

## 5. RENCANA BERKAS (file-by-file)

### 5.1 Berkas BARU

| Jalur | Jenis | Tanggung jawab |
|---|---|---|
| `src/components/deck/DeckProvider.tsx` | **client** | Engine rAF+CSS-var: timeline, inertia, snap, hash, keyboard, listener/rAF lifecycle; context. |
| `src/components/deck/Deck.tsx` | **client** | Track + viewport sticky 100svh; render `children` (scene server). |
| `src/components/deck/Scene.tsx` | **server-safe** | `<section>` + `data-scene/data-dwell/data-scene-id`, `aria-labelledby`. |
| `src/components/deck/Reveal.tsx` | presentational | Wrapper `data-t`; tanpa JS. |
| `src/components/deck/DeckUI.tsx` | **client** | Dot nav (`aria-current`), counter `NN/NN`, progress bar (imperatif). |
| `src/components/deck/SoundProvider.tsx` | **client** | Web Audio (spec #8). |
| `src/components/deck/deck.css` | CSS | Gaya deck gated `html.js-deck` (dipakai lewat `globals.css`). |
| `src/components/deck/engine.ts` | TS (bukan React) | Fungsi murni timeline + loop; memudahkan unit test. |
| `src/data/scenes.ts` | data | Pemetaan 9 scene → sumber `src/data/*`; menandai `TODO_CONTENT`. |
| `src/app/robots.ts` | **server** | Ganti `robot.ts` (perbaiki GAP-01). |
| `src/app/opengraph-image.tsx` | **server** | `ImageResponse` 1200×630 dinamis (GAP-05). |
| `src/components/server/JsonLd.tsx` | **server** | `<script type="application/ld+json">` Person + WebSite (GAP-04). |
| `src/components/organism/ContactForm.tsx` | **client** | Form kontak (react-hook-form + zod). |
| `src/app/actions/contact.ts` | **server** (`'use server'`) | Server action `submitContact`: zod + honeypot + rate limit. |
| `src/lib/contact-schema.ts` | TS | Skema zod bersama klien/server. |
| `.dockerignore` | config | Kecilkan context build (GAP-22) — opsional, risiko rendah. |

### 5.2 Berkas DIUBAH

| Jalur | Perubahan | Alasan |
|---|---|---|
| `src/app/layout.tsx` | token `@theme`; inline script `js-deck`; `metadataBase`; `title.template`; `<JsonLd/>`; `suppressHydrationWarning`; putuskan `next-themes` (ADR-003); buang `ReactQueryProvider` dari root (§3b) | GAP-03/04/09/29/30, ADR-002/003 |
| `src/app/globals.css` | ganti blok `:root`/`@theme inline` (token spec), hapus `--color-1..5`/aurora (kecuali dipertahankan UI/UX), tambah `--ring`, import `deck.css` | GAP-18/19/30 |
| `src/data/meta.ts` | perbaiki typo, tambah canonical/alternates/twitter/metadataBase (atau pindah ke `generateMetadata` di `page.tsx`) | GAP-02/03/06 |
| `src/app/sitemap.ts` | hapus entri hash, set `lastModified` stabil; tambah `revalidate` bila ISR diadopsi | GAP-08 |
| `src/app/page.tsx` | rakit `DeckProvider > Deck > Scene×9`; sediakan flat fallback sebagai markup dasar | §4 |
| `src/pages/HomePage.tsx` | **pindahkan** ke `src/components/…` (mis. `src/components/portfolio/Portfolio.tsx`) agar **tidak** menjadi route Pages Router | GAP-07 |
| `src/components/providers/LayoutProvider.tsx` | buang `ReactQueryProvider`; jaga urutan provider | §3b, GAP-15/16 |
| `src/components/templates/ExperienceTemplates.tsx`, `HireMeTemplates.tsx`, `SkillTemplates.tsx` | hapus `'use client'` (jadi server) | GAP-11 |
| `src/components/atom/AnimatedSection.tsx` | **hapus** ATAU jadikan CSS-gated `html.js-deck` (default terlihat) | GAP-09 |
| `src/components/molecules/AnimatedHireMeList.tsx`, `ExperienceCard.tsx` | default terlihat (tanpa `initial opacity:0` di markup server) | GAP-09 |
| `src/components/ui/button.tsx` | `ring-ring` → token aksen / definisikan `--ring` | GAP-30 |
| `src/components/molecules/CardHire.tsx` | ganti `w-0→w-full` dengan `transform: scaleX`; guard `animate-bounce` | GAP-13/31 |
| `src/components/atom/SocialMedia.tsx` | buang setState per-frame + animasi `width`/`height` (pindah ke CSS var) | GAP-12/13/14 |
| `src/components/templates/PromotionTemplates.tsx` | buang setState per-frame; pindah CTA ke scene Contact | GAP-12 |
| `src/components/atom/Navbar.tsx` | hapus `onScroll → setState`; nav jadi dot nav deck (opsional) | GAP-12 |
| `next.config.ts` | `images.domains` → `images.remotePatterns`; **verifikasi** Turbopack vs `webpack()` | GAP-20/21 |

### 5.3 Berkas DIHAPUS / dipensiunkan

- `src/app/robot.ts` → diganti `src/app/robots.ts` (GAP-01).
- `src/lib/axios.ts`, `src/stores/useAppStore.ts` (kode mati — GAP-17) **setelah** konfirmasi pemilik tidak dipakai.
- `src/components/providers/RemoteConfigProvider.tsx` + `src/hooks/useRemoteConfigs.ts` + `src/lib/firebase.ts` + `src/stores/useRemoteConfigStore.ts` → **jika** feature-flag tidak dipakai (GAP-16). Jika dipakai → pindah ke fetch server / lazy.
- `src/app/gradient.css`, `src/app/scrollbar.css` (isi rainbow) → gantikan nilai ber-token (atau hapus).

### 5.4 Pemetaan 9 scene → konten nyata (`src/data/*`)

| # | Scene (per spec orkestrator) | Sumber konten (bukti) | Status |
|---|---|---|---|
| 1 | hero | `ProfileTemplates.tsx:8-13` + `Profile.tsx:23-28` | Ada; **bio = TODO_CONTENT** (perlu 1–3 paragraf) |
| 2 | stack | `skill-data.ts:37-127` (32 skill) + `Marquee` | Ada; gallery visual terbatas |
| 3 | about | Tidak ada berkas bio → turunkan dari `experience-data.ts:10-67` | **TODO_CONTENT** (narasi) |
| 4 | work | `portofolio-data.json` (7 item) + `experience-data.ts` | Ada; **tahun/peran = TODO_CONTENT** |
| 5 | process | Tidak ada data proses | **TODO_CONTENT** (4 langkah; PO: Could) |
| 6 | certs | `certificates-data.json` (7 item) | Ada; **awards = TODO_CONTENT** (tidak ada) |
| 7 | reviews | Tidak ada data testimoni | **TODO_CONTENT** (PO: Won't rilis ini) |
| 8 | contact | `credential-data.json:1-6` (LinkedIn/GitHub/IG/email) + form baru | Form **TODO** (belum ada) |
| 9 | footer | `FooterTemplates.tsx:8-25` | Ada |

**Konten lama yang tidak terpetakan ke 9 slot** (keputusan PO dibutuhkan): `HireMeTemplates`/`hireme-data.ts` (4 item), `SocialMediaTemplates`/`credential-data.json`, `BlogTemplates`/`blog-data.json` (5 video), `PromotionTemplates` (Download CV). Lihat §8.

**Konten yang SUDAH cukup:** stack, work, certs, footer, contact (identitas sosial). **Belum ada:** bio, testimoni, awards, tahun proyek, copy process, form kontak.

---

## 6. RENCANA TEST & VERIFIKASI

> **Catatan batasan peran:** perintah build/lint/test **dijalankan orkestrator** (sub-agent ini dilarang menjalankannya). Berikut perintah + kriteria yang harus dipakai.

### 6.1 Gerbang eksisting
```
npm run lint          # eslint (flat config, eslint.config.mjs)
npm run build         # next build (Turbopack) — WAJIB hijau; .husky/pre-push menjalankan keduanya
```
Bila `npm run build` memakai Turbopack dan SVGR inert (GAP-21), build bisa **tetap hijau** tetapi SVG runtime rusak → tambahkan pemeriksaan runtime (6.3).

### 6.2 Bukti konten 9 scene ada di HTML awal TANPA JS
Setelah `npm run build && npm run start` (atau langsung dari artefak build):
```
# cara A — membaca artefak prerender (sudah terbukti bekerja di repo ini)
grep -c "Software Developer" .next/server/app/index.html        # hero
grep -c "Stack"              .next/server/app/index.html        # stack
grep -c "Work Experience"    .next/server/app/index.html        # work
grep -c "Certification"      .next/server/app/index.html        # certs
grep -c "Social Media"       .next/server/app/index.html        # contact
# kriteria: setiap scene ≥ 1; DAN tidak ada "opacity:0" untuk konten scene utama:
grep -c "opacity:0" .next/server/app/index.html                 # target: 0 (dari 41 hari ini)

# cara B — curl server hidup
curl -s localhost:3000/ | grep -o '<h1[^>]*>[^<]*</h1>'        # tepat SATU h1 (spec #7)
curl -s localhost:3000/ | grep -c 'aria-labelledby'            # setiap scene punya
curl -sI localhost:3000/robots.txt                             # 200 (bukan 404) — GAP-01
curl -s localhost:3000/sitemap.xml | head
curl -s localhost:3000/opengraph-image | file -                # image/png
```

### 6.3 Uji fungsional
- **No-JS:** matikan JavaScript di browser → seluruh 9 blok terlihat & dapat di-scroll sampai footer; tidak ada layar kosong; tombol Contact/CV tetap berfungsi.
- **Flat-mode 390px:** viewport < 820px → tidak ada deck; cek tidak ada konten terpotong; dot/counter **tidak** dirender (agar tidak menyesatkan).
- **reduced-motion:** `prefers-reduced-motion: reduce` → deck off, marquee/pulse/bounce mati.
- **SVG (GAP-21):** buka scene stack → ikon skill tampil (bila `Icon.src` undefined → regresi SVGR terbukti).
- **Deck:** satu langkah input = satu perpindahan scene (tidak melompati >1); batas awal/akhir tidak error; dot nav & counter `NN/NN` akurat; hash deep link `#work` mendarat di scene benar.
- **Snap:** berhenti di zona transisi → ease ke batas terdekat; scroll cepat → tidak dilawan.

### 6.4 Lighthouse ≥ 95
```
npx lighthouse http://localhost:3000 --preset=desktop --output=json --output-path=./lh.json \
  --chrome-flags="--headless=new"
# kriteria: Performance ≥95, Accessibility ≥95, Best Practices ≥95, SEO ≥95;
#            LCP < 2.5s, CLS < 0.1, INP < 200ms.
# cek khusus CLS: pastikan kelas js-deck di <head> mencegah perpindahan (deck aktif di paint pertama).
```

### 6.5 Uji sound (spec #8)
- Default **mati**: tidak ada `AudioContext` sebelum gesture pertama (instrumentasi/devtools).
- Setelah gesture + toggle ON: hanya event diskret berbunyi; rate limit 1/400 ms; ≤6 stagger tick/scene.
- Tab `document.hidden` → `AudioContext.suspend()` (cek via `context.state`).
- `prefers-reduced-motion` → tidak auto-on.

### 6.6 Dampak Dockerfile/k8s/CI
- Bila **tanpa** `output:'standalone'` (rekomendasi): Dockerfile/CI/k8s **tidak berubah**. `.husky/pre-push` tetap `lint && build` (cukup, tetapi **tidak** menutup GAP-21 → pertimbangkan menambah langkah verifikasi SVG atau smoke-test).
- Bila **memakai** `output:'standalone'`: `Dockerfile` wajib diubah (`CMD ["node",".next/standalone/server.js"]`, `COPY .next/static`, `COPY public`); CI `docker build --build-arg ENV_FILE=.env.staging` tetap; k8s `containerPort 3000` tetap. **Laporkan eksplisit.**

---

## 7. KEAMANAN & RISIKO

### 7.1 Server action form kontak
- `'use server'` + **validasi zod di server** (`src/lib/contact-schema.ts`), bukan hanya di klien.
- **Honeypot**: field tersembunyi (`display:none`/`aria-hidden` + `tabindex="-1"`) yang harus kosong; isian → tolak diam.
- **Rate limit**: per-IP (mis. Map in-memory + TTL, atau penyedia seperti Upstash bila multi-replica — k8s `replicas: 1` (`deployment.yml:6`) membuat in-memory memadai untuk sekarang, tetapi rapuh bila naik replica). Catat sebagai risiko.
- Penting: Next.js sudah punya proteksi origin server action; tetap validasi panjang/bidang & **jangan** echo HTML input (anti-XSS).
- **Tidak ada secret di kode**: kirim via env server (bukan `NEXT_PUBLIC_*`) bila memakai layanan email (Resend/SMTP). Saat ini `src` bersih dari secret (GAP-24) — pertahankan.

### 7.2 Risiko dependensi
- **Rekomendasi 0 dep baru** (ADR-001) → tidak ada risiko lisensi (GSAP/Lenis), ukuran, atau maintenance baru. Bila UI/UX menambah font (Anton/Inter), itu **aset** self-hosted, bukan dependensi JS.
- `zod` **sudah** ada (`package.json:31`, v4) dan react-hook-form + `@hookform/resolvers` sudah ada → **tidak** perlu dependensi baru untuk form.

### 7.3 Risiko regresi React 19 Strict Mode dengan animasi imperatif
- Efek dobel-invoke di dev: engine harus **idempoten** (§4.5). Risiko utama = listener/rAF ganda → animasi "dobel kecepatan" atau memory leak. Mitigasi: instance per-mount via `useRef`, `destroy()` menyeluruh, tanpa singleton modul.
- Jangan pasang listener di module scope; jangan tulis CSS var dari dua sumber.
- Uji: jalankan `next dev` dan pastikan console React tidak melaporkan mismatch/leak; cek `getEventListeners(window)` (devtools) setelah HMR berulang.

### 7.4 Risiko lain
- **Turbopack vs SVGR (GAP-21)** — risiko rilis tertinggi saat ini; verifikasi sebelum revamp.
- **Snap & scroll-jack** — risiko UX; mitigasi spec #3 (hanya saat idle di zona transisi).
- **Konten > 100svh** — scene dengan 7 proyek/7 sertifikasi bisa melebihi viewport; butuh aturan `overflow-y:auto` internal + `tabindex/role=region` (UX §6.3) agar tidak ada konten tak terjangkau.
- **Hash lama** (`#profile`, dst.) harus tetap valid (BR-047) atau tautan eksternal mati.

---

## 8. Pertanyaan / Keputusan yang Dibutuhkan + Asumsi

**Untuk Product Owner:**
1. **Jumlah scene final?** Spec orkestrator menetapkan **9** (hero, stack, about, work, process, certs, reviews, contact, footer), tetapi PRD menandai Testimonial = **Won't**, Process = **Could**, Awards tak ada data. → Berapa N final? (formula timeline generik, tetapi `dwell[]`, track height & counter bergantung N).
2. **Urutan scene:** spec orkestrator (…work→process→certs→reviews…) vs UI/UX (…work→experience→process→certs→testimonial…) — mana yang mengikat?
3. **Konten lama yang tidak masuk 9 slot** (Blog 5 video, SocialMedia, Why-Hire-Me/4 item, Download CV): dipindah ke route terpisah, diserap ke scene, atau dihapus? (PRD §7 & Q-09)
4. **Tujuan pengiriman form kontak** (email service / Firestore / mailto saja)? Menentukan apakah server action+secret diperlukan. (PRD Q-10)

**Untuk UI/UX Engineer:**
5. **Arah reveal:** spec orkestrator menyebut `clip-path inset dari **bawah**`; design spec UI/UX (`§3.0`, `inset(0 0 var(--reveal) 0)`) menyebut dari **atas**. Mana yang final? (mempengaruhi CSS & snap).
6. **Snap zona & durasi:** spec menyebut idle 140 ms tanpa rentang; UI/UX menyebut zona `[0.42, 0.58]` + transisi ≤600 ms. Perlu satu angka yang mengikat.
7. **Light mode** dipertahankan atau dark-first? (mempengaruhi ADR-003 + jumlah token) (PRD Q-08)
8. Konfirmasi token `--ring`/danger (GAP-30) apakah boleh ditambah di luar daftar token user.

**Untuk pemilik (Fauzi):**
9. Data `TODO_CONTENT`: bio (1–3 paragraf), testimoni (+izin), awards, tahun/peran proyek, copy Process 01–04, aset gambar proyek unik.
10. Apakah `lib/axios.ts`, `useAppStore.ts`, RemoteConfig/Firebase masih akan dipakai? (bila tidak → dihapus)
11. Boleh menambah tooling analitik untuk mengukur metrik konversi? (PRD Q-01)

**Asumsi yang dipakai dokumen ini (ditandai tegas):**
- **[ASUMSI-1]** N = 9 scene aktif seperti spec orkestrator; `dwell[]` persis `[0.7,1.3,1.5,1.5,1.7,1.3,1.3,0.7,0.4]`; `T=0.8vh`.
- **[ASUMSI-2]** Next 16.2.3 build memakai Turbopack sehingga `webpack()` inert (dari bukti chunk `turbopack-*`; **belum** diuji dengan `next build --webpack`).
- **[ASUMSI-3]** `output:'standalone'` **tidak** diadopsi pada rilis ini.
- **[ASUMSI-4]** react-query/Firebase/RemoteConfig **tidak** dipakai pada rilis ini (konsekuensi keputusan §3b) — perlu konfirmasi pemilik.
- **[ASUMSI-5]** Preferensi sound disimpan di `localStorage`.
- **[ASUMSI-6]** `replicas: 1` di k8s → rate limit in-memory memadai untuk sekarang.

---

## 9. ADR (Architecture Decision Records)

### ADR-001: Engine deck — rAF tunggal + CSS custom property (bukan GSAP ScrollTrigger + Lenis)
```
Status      : Proposed
Konteks     : Spec revamp mendefinisikan timeline eksplisit (start_i, p/q/tin/tout, easeInOutCubic,
              snap idle 140ms) dan menuntut SSR-first + flat fallback + tanpa setState per frame.
              Repo belum punya gsap/lenis (terverifikasi: node_modules kosong untuk keduanya).
Opsi        : A) GSAP ScrollTrigger + Lenis + @gsap/react (3 dep, ±45–60KB) — memetakan ulang rumus ke
                 API pihak ketiga; risiko Strict Mode/lisensi/ukuran.
              B) Loop rAF tunggal menulis --p/--q/--tin/--tout (0 dep, ±2–3KB) — 1:1 dengan rumus spec.
Keputusan   : B.
Konsekuensi : (+) nol dependensi, kontrol penuh, Strict-Mode-safe, mudah diuji (fungsi murni).
              (−) kita memiliki edge case (resize/hash/snap/momentum) — semuanya sudah dispesifikasikan.
              (−) bila kelak butuh fitur ScrollTrigger lanjutan, perlu swap di belakang DeckProvider.
```

### ADR-002: Keluarkan react-query dari jalur render awal
```
Status      : Proposed
Konteks     : ReactQueryProvider membungkus SEMUA konten dari root (LayoutProvider.tsx:13/ReactQueryProvider.tsx:6)
              dengan QueryClient di module scope (bahaya cache lintas request); TIDAK ada konsumen ter-mount
              (useRemoteConfigs hanya dipakai RemoteConfigProvider yang tak pernah di-import).
Opsi        : A) Pertahankan di root; B) Buang dari root, adopsi lazy saat dibutuhkan.
Keputusan   : B.
Konsekuensi : (+) bundle awal lebih kecil, hilangnya risiko shared cache, jalur render lebih ringan.
              (−) bila feature-flag remote config tetap diinginkan, harus dipindah ke fetch server / lazy leaf.
```

### ADR-003: Dark-first (satu palet) — keputusan final di PO/UI-UX
```
Status      : Proposed (rekomendasi teknis)
Konteks     : layout.tsx:26-31 memakai defaultTheme="dark" + enableSystem + toggle; target revamp = dark editorial.
              Dua palet = token ganda, permukaan tes ganda, risiko FOUC/CLS saat switch; deck bersatu background.
              Catatan: <html> TANPA suppressHydrationWarning (layout.tsx:24) → risiko mismatch next-themes.
Opsi        : A) Dark-first (data-theme="dark" statis); B) Pertahankan toggle + palet terang penuh.
Keputusan   : Rekomendasi teknis A; keputusan akhir milik PO/UI-UX (PRD Q-08 menandai ini Must-sebagai-keputusan).
Konsekuensi : (A) (+) satu palet, CLS rendah, deck sederhana; (−) sebagian preferensi pengguna hilang, wajib
              hapus enableSystem/toggle (Navbar.tsx:104-106,126).
              (B) (+) aksesibilitas preferensi; (−) WAJIB tambah suppressHydrationWarning (GAP-29) + definisikan
              palet terang + `--ring` (GAP-30).
```

### ADR-004: Tidak mengaktifkan output:'standalone' pada rilis ini
```
Status      : Proposed
Konteks     : Dockerfile node:20-alpine: npm install → build → CMD ["npm","start"] (Dockerfile:17-29);
              k8s targetPort 3000; CI docker build --build-arg ENV_FILE=.env.staging (deploy.yml:31).
              next.config.ts tidak punya output.
Opsi        : A) Tambah output:'standalone' (image kecil, runtime tanpa node_modules) → WAJIB rewrite Dockerfile.
              B) Biarkan (npm start) + tambah .dockerignore untuk mengecilkan context.
Keputusan   : B.
Konsekuensi : (B) (+) nol risiko ke CI/k8s; (−) image lebih besar. Bila (A) diadopsi: laporkan eksplisit
              perubahan Dockerfile (CMD node server.js, COPY .next/standalone/.next/static/public) + verifikasi k8s/CI.
```

---

## 10. HANDOFF

```
Dari   : technical-writer-engineer
Ke     : product-owner (keputusan scope) & uiux-engineer (harmonisasi reveal/angka) 
         + implementasi (engine deck, form kontak, SEO)
Tujuan : Bahan implementasi revamp "dark editorial deck" yang SSR-first, flat-fallback, SEO-lengkap,
         dan aman terhadap Docker/k8s/CI.
Hasil  : (1) Audit 32 temuan (GAP-01..GAP-32) dengan bukti path:baris & output build nyata.
         (2) 4 ADR (engine rAF+CSS-var; react-query keluar root; dark-first; tanpa standalone).
         (3) Desain engine: rumus timeline lengkap (start/p/q/tin/tout/ease), track = 116.8vh,
             update tanpa setState, Strict-Mode cleanup, scrollTo/hash/snap 140ms, inline script html.js-deck.
         (4) Rencana berkas baru/ubah/hapus + pemetaan 9 scene → src/data/* dengan TODO_CONTENT.
         (5) Rencana test (lint/build, grep HTML awal, no-JS, 390px, Lighthouse, sound, Docker/k8s/CI).
Batasan : Dokumen ini TIDAK mengubah scope bisnis (PO) maupun token/visual (UI/UX); hanya kelayakan teknis.
Pertanyaan/Keputusan yang dibutuhkan: §8 (11 butir; kritis: jumlah/urutan scene, arah reveal, tujuan form,
         nasib fitur lama, adopsi standalone, verifikasi Turbopack/SVGR).
```

---

*Dokumen ini adalah analisis & desain teknis. Tidak ada berkas kode yang diubah. Semua klaim kode diverifikasi terhadap repo & output build; asumsi ditandai `[ASUMSI]`.*
